/* eslint-disable @typescript-eslint/no-explicit-any */
import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewEncapsulation, effect, inject, signal, untracked } from '@angular/core';
import * as d3 from 'd3';
import { feature, merge } from 'topojson-client';
import { SplashService, TooltipService } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { BalticDataService, INDS } from './baltic-data.service';
import { BalticStateService } from './baltic-state.service';
import { b64bytes, u16, undelta, unpack } from './unpack';

const LOD_K = 3.5;
const RW = [0.3, 0.5, 0.8, 1.25, 2.0];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Map: SVG units/basins/labels, canvas land/catchments/rivers, d3 zoom, LOD swap, intro choreography. */
@Component({
  selector: 'app-baltic-map',
  standalone: true,
  templateUrl: './baltic-map.component.html',
  styleUrl: './baltic-map.component.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class.map--inputs]': 'st.isInputs()',
    '[class.map--choose]': "st.phase() === 'choose'",
    '[class.map--intro]': "st.phase() !== 'off'"
  }
})
export class BalticMapComponent implements AfterViewInit, OnDestroy {
  readonly i18n = inject(I18nService);
  readonly st = inject(BalticStateService);
  private readonly data = inject(BalticDataService);
  private readonly tip = inject(TooltipService);
  private readonly splash = inject(SplashService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly ready = signal(false);
  private readonly reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private svg!: d3.Selection<any, any, any, any>;
  private zoomLayer!: d3.Selection<any, any, any, any>;
  private cv!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private projection = d3.geoConicEqualArea().parallels([55, 64]).rotate([-20, 0]);
  private path = d3.geoPath(this.projection);
  private zoom!: d3.ZoomBehavior<any, any>;
  private zt: d3.ZoomTransform = d3.zoomIdentity;
  private unitSel!: d3.Selection<any, any, any, any>;
  private edgeSel!: d3.Selection<any, any, any, any>;
  private basinSel!: d3.Selection<any, any, any, any>;
  private labelSel!: d3.Selection<any, any, any, any>;
  private ovBasins: d3.Selection<any, any, any, any>[] = [];
  private edgeById = new Map<string, any>();
  private OPEN_SEA = new Set<string>();

  // canvas layers
  private CATCH: any = null;
  private RIV: any[] | null = null;
  private P2: any = null;
  private hoverId = -1;
  private hoverRiv: Path2D | null = null;
  private drawQueued = false;
  // cached bitmap of the heavy layers (lakes, catchments, rivers, divides), reused while zooming
  private base = document.createElement('canvas');
  private baseT = d3.zoomIdentity;
  private baseKey: any[] = [];
  private baseDirty = true;
  private zooming = false;
  private zoomT: any = 0;

  // level of detail
  private FULL: any = null;
  private lodT: any = 0;
  private lodCache = new Map<string, string>();
  private lodBasinCache = new Map<string, string>();

  // intro
  private framed = false;
  private raf = 0;
  private savedView = this.st.view();
  private prev: any = {};
  private ro?: ResizeObserver;
  private rz: any;
  private onResize = () => { clearTimeout(this.rz); this.rz = setTimeout(() => this.relayoutKeepView(), 120); };

  constructor() {
    // recolor on any data-affecting state
    effect(() => {
      if (!this.ready()) return;
      const s = this.st;
      const view = s.view(), scope = s.scope(), phase = s.phase();
      s.ind(); s.comp(); s.yi(); s.basin(); s.unit(); this.i18n.lang(); s.scales();
      untracked(() => {
        const animate = this.prev.view === view && this.prev.scope === scope;
        this.prev = { view, scope };
        this.recolor(animate);
        if (phase === 'choose') this.paintOV();
        if (phase === 'off') this.applyLOD();
        this.scheduleDraw();
      });
    });
    // layers
    effect(() => {
      const l = this.st.layers();
      if (!this.ready()) return;
      untracked(() => {
        if (this.prev.catch !== undefined && this.prev.catch !== l.catch) { this.setHover(-1); this.relayoutKeepView(); } else this.scheduleDraw();
        this.prev.catch = l.catch;
      });
    });
    effect(() => {
      const n = this.st.resetZoom();
      if (this.ready() && n) untracked(() => this.svg.transition().duration(500).call(this.zoom.transform as any, d3.zoomIdentity));
    });
    // intro choreography
    effect(() => {
      const ph = this.st.phase();
      if (this.ready() && ph === 'choose') untracked(() => this.startIntro());
    });
    effect(() => {
      const k = this.st.introPick();
      if (this.ready() && k) untracked(() => setTimeout(() => this.afterPick(k), this.reduce ? 50 : 850));
    });
    effect(() => {
      const n = this.st.skipIntro();
      if (this.ready() && n) untracked(() => this.endIntro());
    });
  }

  ngAfterViewInit() {
    const d = this.data, host = d3.select(this.host);
    this.cv = this.host.querySelector('canvas')!;
    this.ctx = this.cv.getContext('2d')!;
    this.svg = host.select('svg.map');
    this.zoomLayer = this.svg.select('.zoom-layer');
    const fix = (g: any) => this.fixWinding(g);
    d.GEO.features.forEach((f: any) => fix(f.geometry));
    d.BASINGEO.features.forEach((f: any) => fix(f.geometry));
    fix(d.LAND.geometry);
    this.OPEN_SEA = d.OPEN_SEA;
    const os = this.OPEN_SEA;
    // open-sea units first, so coastal strips are drawn on top of them
    this.unitSel = this.zoomLayer.select('.unit-layer').selectAll('path')
      .data(d.GEO.features.slice().sort((a: any, b: any) => (os.has(a.id) ? 0 : 1) - (os.has(b.id) ? 0 : 1))).join('path').attr('class', 'unit');
    this.edgeSel = this.zoomLayer.select('.edge-layer').selectAll('path').data(d.GEO.features.filter((f: any) => !os.has(f.id))).join('path').attr('class', 'edge');
    this.edgeSel.each((f: any, i, nodes) => this.edgeById.set(f.id, nodes[i]));
    this.basinSel = this.zoomLayer.select('.basin-layer').selectAll('path').data(d.BASINGEO.features).join('path').attr('class', 'basin');
    this.labelSel = this.zoomLayer.select('.label-layer').selectAll('g').data(d.BASINGEO.features).join('g').attr('class', 'blabel');
    const labelIn = this.labelSel.append('g').attr('class', 'blabel__in'); // moved by the intro reveal
    labelIn.append('text').attr('class', 'blabel__name');
    labelIn.append('text').attr('class', 'blabel__val').attr('dy', '1.25em');
    this.ovBasins = ['N', 'P'].map(k => host.select(`.ov--${k} .ovz`).append('g').selectAll('path').data(d.BASINGEO.features).join('path').attr('class', 'basin'));

    this.zoom = d3.zoom().scaleExtent([0.3, 24]).on('zoom', (e: any) => {
      this.zt = e.transform;
      this.scheduleLOD();
      this.zooming = true; clearTimeout(this.zoomT);
      this.zoomT = setTimeout(() => { this.zooming = false; this.baseDirty = true; this.scheduleDraw(); }, 150);
      d3.select('#hatch').attr('patternTransform', `rotate(135) scale(${1 / e.transform.k})`);
      d3.select('#hatch-light').attr('patternTransform', `rotate(45) scale(${1 / e.transform.k})`);
      this.zoomLayer.attr('transform', e.transform);
      host.selectAll('.ovz').attr('transform', e.transform);
      this.labelSel.style('font-size', 12 / e.transform.k + 'px');
      this.scheduleDraw();
    });
    this.svg.call(this.zoom as any).on('dblclick.zoom', null);
    this.bindEvents();

    this.st.yi.set(d.NY - 1);
    this.layout();
    this.ready.set(true);
    this.loadCatchments();
    d.loadFull().then(t => t && this.setFull(t)).catch(e => console.warn('full geometry', e));
    addEventListener('resize', this.onResize);
    const dock = document.querySelector('.dock-wrap');
    if (dock) { this.ro = new ResizeObserver(this.onResize); this.ro.observe(dock); }
    // map is drawn: let the splash go, the entry screen follows
    requestAnimationFrame(() => this.splash.finish());
  }

  ngOnDestroy() {
    removeEventListener('resize', this.onResize);
    this.ro?.disconnect();
    cancelAnimationFrame(this.raf);
    clearTimeout(this.zoomT);
  }

  @HostListener('window:keydown.escape')
  onEscape() {
    if (this.st.phase() === 'reveal' || this.st.phase() === 'years') this.st.skipIntro.update(n => n + 1);
    else if (this.st.phase() === 'off') this.st.clearSelection();
  }

  private get isInputs() { return this.st.isInputs(); }
  private fixWinding(geom: any) {
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
    polys.forEach((rings: any[]) => { if (d3.geoArea({ type: 'Polygon', coordinates: rings } as any) > 2 * Math.PI) rings.forEach(r => r.reverse()); });
  }

  // ── events ──
  private showTip(html: string, ev: MouseEvent) { this.tip.show('', ev.clientX, ev.clientY + 16, 'bottom', 0, { html }); }
  private bindEvents() {
    const st = this.st;
    this.svg.on('mousemove.catch', (ev: MouseEvent) => {
      if (ev.target !== this.svg.node()) { this.setHover(-1); return; }
      const i = this.catchAt(ev);
      this.setHover(i);
      if (i >= 0) this.showTip(this.catchTip(this.CATCH.groups[i]), ev); else this.tip.hide();
    }).on('mouseleave.catch', () => { this.setHover(-1); this.tip.hide(); });
    this.basinSel.on('mousemove', (ev: MouseEvent, d: any) => { this.setHover(-1); this.showTip(this.basinTip(d.id), ev); })
      .on('mouseleave', () => this.tip.hide())
      .on('click', (ev: MouseEvent, d: any) => { ev.stopPropagation(); this.selectBasin(d.id, [ev.clientX, ev.clientY]); });
    this.unitSel.on('mousemove', (ev: MouseEvent, d: any) => { this.setHover(-1); this.showTip(this.unitTip(this.U(d)), ev); })
      .on('mouseleave', () => this.tip.hide())
      .on('click', (ev: MouseEvent, d: any) => { ev.stopPropagation(); if (this.U(d).gap) return; this.selectUnit(d.id, [ev.clientX, ev.clientY]); });
    this.svg.on('click', (ev: MouseEvent) => {
      if (ev.target === this.svg.node() && this.isInputs) {
        const i = this.catchAt(ev);
        if (i >= 0) { this.selectBasin(this.CATCH.groups[i].code, [ev.clientX, ev.clientY]); return; }
      }
      if (st.unit() || st.basin()) st.clearSelection();
    });
  }
  private U(d: any) { return this.data.BYID[this.st.ind()].get(d.id); }

  // ── tooltips ──
  private basinTip(b: string) {
    const T = this.i18n.t(), s = this.st, d = this.data, i = s.yi(), n = s.ind(), c = s.comp();
    return `<b>${T.basins[b]}</b><div>${T.indLong[n]} · ${T.comp[c].toLowerCase()} · ${d.YEARS[i]}</div>
      <div>${T.bfields.value}: <b>${s.fmtT(d.val(n, c, b, i))} ${T.tpy}</b></div>
      <div>${T.bfields.ref}: <b>${s.fmtT(d.refMean(n, c, b))} ${T.tpy}</b></div>
      <div>${T.bfields.chg}: <b>${s.fmtP(d.pct(n, c, b, i))}</b></div>`;
  }
  private unitTip(u: any) {
    const T = this.i18n.t(), s = this.st;
    if (u.gap) return `<b>${T.gapTitle}</b><div>${T.gapNote}</div>`;
    const rows = !u.a ? `<div>${T.notAssessed}</div>` :
      `<div>EQRS: <b>${s.fmt(u.eqrs)} · ${(T.classes as any)[u.k]}</b></div><div>ER: <b>${s.fmt(u.er)}</b></div>`;
    return `<b>${u.n}</b><div>${u.id} · ${(T.countries as any)[u.c] || u.c} · ${u.b}</div><div>${T.indLong[s.ind()]} · ${T.assess}</div>${rows}`;
  }
  private catchTip(g: any) {
    const T = this.i18n.t(), s = this.st, pl = this.i18n.lang() === 'pl', cn = (n: string) => (pl ? n : T.ctryName[n] || n);
    const name = g.name || (g.kind === 'coast' ? T.coastStrip : T.catchUnnamed);
    return `<b>${name}</b><div>${T.drainsTo}: ${T.basins[g.code]}${g.place ? ' · ' + g.place : ''}</div>
      <div>${T.cArea}: <b>${s.fmtT(g.area)} ${T.km2}</b></div>
      ${g.dis ? `<div>${T.cDis}: <b>${s.fmt(g.dis, g.dis < 10 ? 1 : 0)} m³/s</b></div>` : ''}
      ${g.len ? `<div>${T.cLen}: <b>${s.fmtT(g.len)} km</b></div>` : ''}
      ${g.ctry && g.ctry.length ? `<div>${T.cCtry}: ${g.ctry.slice(0, 4).map((c: any) => `${cn(c[0])} ${c[1] < 1 ? '<1' : Math.round(c[1])}%`).join(', ')}</div>` : ''}`;
  }

  // ── selection ──
  private selectBasin(b: string, pt: number[]) {
    const s = this.st;
    s.basin.set(s.basin() === b ? null : b); s.unit.set(null);
    if (s.basin()) this.ensureVisible(pt, this.data.BASINGEO.features.find((f: any) => f.id === b));
  }
  private selectUnit(id: string, pt: number[]) {
    const s = this.st;
    s.unit.set(s.unit() === id ? null : id); s.basin.set(null);
    if (s.unit()) this.ensureVisible(pt, this.data.GEO.features.find((f: any) => f.id === id));
  }
  // keep what was clicked clear of the detail card: pan gently instead of refitting the map
  private ensureVisible(pt: number[], f: any) {
    if (innerWidth <= 960) return;
    requestAnimationFrame(() => {
      const card = document.querySelector('.detail');
      if (!card) return;
      const x = pt ? pt[0] : f ? this.zt.apply(this.path.centroid(f) as any)[0] : NaN;
      if (isNaN(x)) return;
      const edge = card.getBoundingClientRect().left - 32;
      if (x > edge) this.svg.transition().duration(450).ease(d3.easeCubicOut).call(this.zoom.translateBy as any, (edge - x - 48) / this.zt.k, 0);
    });
  }

  // ── layout ──
  private fitTarget() {
    if (!(this.CATCH && this.st.layers().catch)) return this.data.GEO;
    return { type: 'FeatureCollection', features: this.data.GEO.features.concat([{ type: 'Feature', geometry: { type: 'MultiPoint', coordinates: this.CATCH.fitPts } }]) };
  }
  private layout() {
    const W = innerWidth, H = innerHeight;
    const dock = document.querySelector('.dock-wrap');
    const dockH = dock ? dock.getBoundingClientRect().height : 160;
    document.documentElement.style.setProperty('--dock-h', dockH + 32 + 'px');
    this.projection.fitExtent([[16, 74], [W - 16, H - dockH - 32]], this.fitTarget() as any);
    this.svg.attr('viewBox', `0 0 ${W} ${H}`);
    const path = this.path;
    this.unitSel.attr('d', (d: any) => (d.__ov = path(d))).each((d: any) => { d.__bb = path.bounds(d); d.__lod = 'ov'; });
    this.basinSel.attr('d', (d: any) => (d.__ov = path(d))).each((d: any) => { d.__bb = path.bounds(d); d.__lod = 'ov'; });
    this.edgeSel.attr('d', (d: any) => d.__ov);
    this.lodCache.clear(); this.lodBasinCache.clear();
    this.ovBasins.forEach(o => o.attr('d', path as any));
    this.buildPaths(); this.draw();
    if (this.st.phase() !== 'off' && this.framed) this.svg.call(this.zoom.transform as any, this.baltTransform());
    this.applyLOD();
    this.labelSel.attr('transform', (d: any) => { const c = this.labelPos(d); return `translate(${c[0]},${c[1]})`; });
  }
  // label at the centroid of the largest polygon part
  private labelPos(f: any) {
    const parts = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates];
    let best: any = null, ba = -1;
    parts.forEach((p: any) => { const g = { type: 'Polygon', coordinates: p }; const a = this.path.area(g as any); if (a > ba) { ba = a; best = g; } });
    const c = this.path.centroid(best);
    const nudge = ({ KAT: [-6, 0], DS: [-26, -6], GUR: [0, 8], GUF: [10, 0] } as any)[f.id] || [0, 0];
    return [c[0] + nudge[0], c[1] + nudge[1]];
  }
  // refit (e.g. a layer changes the extent) while keeping the current view on screen
  private relayoutKeepView() {
    if (!this.ready()) return;
    const W = innerWidth, H = innerHeight, zt = this.zt;
    if (Math.abs(zt.k - 1) < 1e-6 && Math.abs(zt.x) < 0.5 && Math.abs(zt.y) < 0.5) { this.layout(); return; }
    const c = this.projection.invert!(zt.invert([W / 2, H / 2]))!, eff = this.projection.scale() * zt.k;
    this.layout();
    const k2 = eff / this.projection.scale(), q = this.projection(c)!;
    this.svg.call(this.zoom.transform as any, d3.zoomIdentity.translate(W / 2 - k2 * q[0], H / 2 - k2 * q[1]).scale(k2));
  }

  // ── level of detail ──
  private scheduleLOD() { clearTimeout(this.lodT); this.lodT = setTimeout(() => this.applyLOD(), 160); }
  private setFull(topo: any) {
    const fc: any = feature(topo, topo.objects.units);
    fc.features.forEach((f: any) => this.fixWinding(f.geometry));
    this.FULL = { topo, byId: new Map(fc.features.map((f: any) => [f.id, f])), basins: new Map() };
    this.applyLOD();
  }
  private fullBasin(c: string) {
    const F = this.FULL;
    if (!F.basins.has(c)) {
      const g: any = merge(F.topo, F.topo.objects.units.geometries.filter((x: any) => this.data.UNIT_BASIN[x.id] === c));
      this.fixWinding(g);
      F.basins.set(c, { type: 'Feature', id: c, geometry: g });
    }
    return F.basins.get(c);
  }
  private applyLOD() {
    if (!this.FULL || !this.unitSel) return;
    const zt = this.zt, detail = zt.k >= LOD_K;
    const [vx0, vy0] = zt.invert([0, 0]), [vx1, vy1] = zt.invert([innerWidth, innerHeight]);
    const vis = (b: any) => b && b[1][0] >= vx0 && b[0][0] <= vx1 && b[1][1] >= vy0 && b[0][1] <= vy1;
    const swap = (sel: d3.Selection<any, any, any, any>, cache: Map<string, string>, get: (id: string) => any) => {
      const self = this;
      sel.each(function (d: any) {
        const want = detail && vis(d.__bb) ? 'full' : 'ov';
        if (want === d.__lod) return;
        let p = d.__ov;
        if (want === 'full') {
          p = cache.get(d.id);
          if (p === undefined) { const f = get(d.id); p = f ? self.path(f) : d.__ov; cache.set(d.id, p!); }
        }
        (this as SVGPathElement).setAttribute('d', p);
        d.__lod = want;
        const e = self.edgeById.get(d.id);
        if (e && sel === self.unitSel) e.setAttribute('d', p);
      });
    };
    if (this.isInputs) swap(this.basinSel, this.lodBasinCache, id => this.fullBasin(id));
    else swap(this.unitSel, this.lodCache, id => this.FULL.byId.get(id));
  }

  // ── colours ──
  private unitFill(u: any) {
    const sc = this.st.scales();
    if (!u || !u.a) return 'url(#hatch)';
    if (this.st.view() === 'eqrs') return sc.cls[u.k];
    return u.er == null ? 'url(#hatch-light)' : sc.erScale(u.er);
  }
  private recolor(animate: boolean) {
    const s = this.st, T = this.i18n.t(), d = this.data, sc = s.scales();
    const inp = this.isInputs, ind = s.ind(), comp = s.comp(), yi = s.yi();
    if (inp) {
      if (s.phase() !== 'reveal' && s.phase() !== 'years') {
        (animate ? (this.basinSel.transition().duration(350) as any) : this.basinSel).attr('fill', (x: any) => sc.pScale(d.pct(ind, comp, x.id, yi)));
        this.labelSel.select('.blabel__name').text((x: any) => T.basins[x.id]);
        this.labelSel.select('.blabel__val').text((x: any) => s.fmtP(d.pct(ind, comp, x.id, yi)));
      }
    } else {
      // units outside the chosen scope lose their data colour, so only the scope carries colour
      const fillOf = (x: any) => { const u = this.U(x); return s.inScope(u) ? this.unitFill(u) : sc.map.dim; };
      this.unitSel.interrupt();
      (animate ? (this.unitSel.transition().duration(350) as any) : this.unitSel).attr('fill', fillOf);
      this.unitSel.classed('is-dim', (x: any) => !s.inScope(this.U(x)));
      this.edgeSel.classed('is-dim', (x: any) => !s.inScope(this.U(x)));
      // thin coastal strips: outline them in their own colour so they stay visible at Baltic scale
      const coast = s.scope() === 'coast';
      this.unitSel.style('stroke', (x: any) => { const u = this.U(x); if (!coast || u.os || !s.inScope(u)) return null; const f = this.unitFill(u); return f.startsWith('url') ? null : f; })
        .style('stroke-width', (x: any) => { const u = this.U(x); return coast && !u.os && u.a ? '2.2px' : null; });
    }
    this.basinSel.classed('is-selected', (x: any) => x.id === s.basin());
    this.unitSel.classed('is-selected', (x: any) => x.id === s.unit());
    if (s.unit()) this.unitSel.filter((x: any) => x.id === s.unit()).raise();
  }

  // ── canvas ──
  private loadCatchments() {
    const get = (u: string) => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
    Promise.all([get('assets/data/catchments.json'), get('assets/data/rivers.json')]).then(([C, R]) => {
      const polys = unpack(C.basinRings, C.basinXY, C.bbox);
      const groups = C.groups.map((g: any, i: number) => {
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        polys[i].forEach(r => { for (let k = 0; k < r.length; k += 2) { x0 = Math.min(x0, r[k]); x1 = Math.max(x1, r[k]); y0 = Math.min(y0, r[k + 1]); y1 = Math.max(y1, r[k + 1]); } });
        return { ...g, i, code: C.codes[i], rings: polys[i], bb: [x0, y0, x1, y1] };
      });
      const divs = unpack(C.divides.lens, C.divides.xy, C.bbox), divBy: any = {};
      let o = 0;
      C.divides.order.forEach((c: string, j: number) => { divBy[c] = divs.slice(o, o + C.divides.counts[j]); o += C.divides.counts[j]; });
      const stats: any = {};
      C.divides.order.forEach((c: string) => {
        const gs = groups.filter((g: any) => g.code === c);
        stats[c] = { area: d3.sum(gs, (g: any) => g.area), rivers: gs.filter((g: any) => g.kind === 'basin').length, top: gs.filter((g: any) => g.name).sort((a: any, b: any) => b.area - a.area).slice(0, 3) };
      });
      const fitPts: number[][] = [];
      Object.values(divBy).forEach((ps: any) => ps.forEach((rings: any) => { const r = rings[0]; for (let k = 0; k < r.length; k += 40) fitPts.push([r[k], r[k + 1]]); }));
      this.CATCH = { groups, divBy, stats, lakes: unpack(C.lakes[0], C.lakes[1], C.bbox), fitPts };
      const [L0, L1, A0, A1] = R.bbox;
      this.RIV = R.rivers.map((rc: any) => ({ cls: rc.cls, cnt: u16(rc.cnt), xy: undelta(rc.xy), g: u16(rc.g), wet: b64bytes(rc.wet || ''), L0, L1, A0, A1 }));
      this.st.catchStats.set(stats);
      this.st.catchStatus.set('ready');
      if (this.st.phase() !== 'off') { this.buildPaths(); this.draw(); } else this.relayoutKeepView();
    }).catch(err => { console.warn('catchments', err); this.st.catchStatus.set('error'); });
  }
  private ringTo(p2: Path2D, r: Float32Array) {
    for (let k = 0; k < r.length; k += 2) { const q = this.projection([r[k], r[k + 1]])!; if (k) p2.lineTo(q[0], q[1]); else p2.moveTo(q[0], q[1]); }
    p2.closePath();
  }
  private riverPath(rc: any, onlyG?: number) {
    const p2 = new Path2D(), proj = this.projection;
    let o = 0, seg = 0;
    const X = (v: number) => rc.L0 + ((rc.L1 - rc.L0) * v) / 65535, Y = (v: number) => rc.A0 + ((rc.A1 - rc.A0) * v) / 65535;
    for (let i = 0; i < rc.cnt.length; i++) {
      const n = rc.cnt[i];
      if (onlyG == null || rc.g[i] === onlyG) {
        let pen = false;
        for (let k = 0; k < n; k++) {
          const q = proj([X(rc.xy[(o + k) * 2]), Y(rc.xy[(o + k) * 2 + 1])])!;
          const wetPrev = k > 0 && rc.wet.length && ((rc.wet[(seg + k - 1) >> 3] >> ((seg + k - 1) & 7)) & 1);
          if (!pen || wetPrev) { p2.moveTo(q[0], q[1]); pen = true; } else p2.lineTo(q[0], q[1]);
        }
      }
      o += n; seg += n - 1;
    }
    return p2;
  }
  private buildPaths() {
    const land = new Path2D();
    d3.geoPath(this.projection, land as any)(this.data.LAND);
    this.P2 = { land };
    this.baseDirty = true;
    const C = this.CATCH;
    if (!C) return;
    const P2 = this.P2, proj = this.projection;
    P2.catch = C.groups.map((g: any) => { const p = new Path2D(); g.rings.forEach((r: Float32Array) => this.ringTo(p, r)); return p; });
    P2.catchBB = C.groups.map((g: any) => {
      const a = proj([g.bb[0], g.bb[1]])!, b = proj([g.bb[2], g.bb[3]])!, c = proj([g.bb[0], g.bb[3]])!, d = proj([g.bb[2], g.bb[1]])!;
      return [Math.min(a[0], b[0], c[0], d[0]), Math.min(a[1], b[1], c[1], d[1]), Math.max(a[0], b[0], c[0], d[0]), Math.max(a[1], b[1], c[1], d[1])];
    });
    P2.all = new Path2D(); P2.catch.forEach((p: Path2D) => P2.all.addPath(p));
    P2.div = {};
    Object.entries(C.divBy).forEach(([c, ps]: any) => { const p = new Path2D(); ps.forEach((rings: any) => rings.forEach((r: Float32Array) => this.ringTo(p, r))); P2.div[c] = p; });
    P2.lakes = new Path2D(); C.lakes.forEach((rings: any) => rings.forEach((r: Float32Array) => this.ringTo(P2.lakes, r)));
    P2.riv = this.RIV!.map(rc => ({ cls: rc.cls, p: this.riverPath(rc) }));
    if (this.hoverId >= 0) this.hoverRiv = this.buildHoverRivers(this.hoverId);
  }
  private buildHoverRivers(id: number) { const p = new Path2D(); this.RIV!.forEach(rc => p.addPath(this.riverPath(rc, id))); return p; }
  private scheduleDraw() { if (this.drawQueued) return; this.drawQueued = true; requestAnimationFrame(() => { this.drawQueued = false; this.draw(); }); }
  private draw() {
    const { cv, ctx, zt } = this, W = innerWidth, H = innerHeight, dpr = devicePixelRatio || 1;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    const P2 = this.P2;
    if (!P2) return;
    const k = zt.k, M = this.st.scales().map, layers = this.st.layers();
    ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * zt.x, dpr * zt.y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = M.land; ctx.fill(P2.land, 'evenodd');
    ctx.strokeStyle = M.landLine; ctx.lineWidth = 0.6 / k; ctx.stroke(P2.land);
    if (!P2.catch) return;
    if (layers.catch || layers.rivers) {
      // inputs that change the bitmap: colours, layer toggles, canvas size
      const key = [M, layers, cv.width, cv.height];
      if (key.some((v, i) => v !== this.baseKey[i])) { this.baseKey = key; this.baseDirty = true; }
      if (this.baseDirty && !this.zooming) this.renderBase();
      const b = this.baseT, s = zt.k / b.k;
      // shortcut: zooming out shows empty margins beyond the cached bitmap until it settles, upgrade is to render the bitmap with a margin
      ctx.setTransform(s, 0, 0, s, dpr * (zt.x - s * b.x), dpr * (zt.y - s * b.y)); ctx.drawImage(this.base, 0, 0);
      ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * zt.x, dpr * zt.y);
    } else { ctx.fillStyle = M.lakes; ctx.fill(P2.lakes, 'evenodd'); }
    const sb = this.st.basin();
    if (layers.catch && this.isInputs && sb && P2.div[sb]) { ctx.fillStyle = M.selFill; ctx.fill(P2.div[sb], 'evenodd'); ctx.strokeStyle = M.accent; ctx.lineWidth = 2 / k; ctx.stroke(P2.div[sb]); }
    if (layers.catch && this.hoverId >= 0) {
      ctx.fillStyle = M.accentFill; ctx.fill(P2.catch[this.hoverId], 'evenodd'); ctx.strokeStyle = M.accent; ctx.lineWidth = 1.4 / k; ctx.stroke(P2.catch[this.hoverId]);
      if (this.hoverRiv) { ctx.strokeStyle = M.hovRiv; ctx.lineWidth = (1.3 * Math.sqrt(k)) / k; ctx.stroke(this.hoverRiv); }
    }
  }
  private renderBase() {
    const { base, cv, zt, P2 } = this, dpr = devicePixelRatio || 1, k = zt.k, M = this.st.scales().map, layers = this.st.layers();
    if (base.width !== cv.width || base.height !== cv.height) { base.width = cv.width; base.height = cv.height; }
    const c = base.getContext('2d')!;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, base.width, base.height);
    c.setTransform(dpr * k, 0, 0, dpr * k, dpr * zt.x, dpr * zt.y); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = M.lakes; c.fill(P2.lakes, 'evenodd');
    if (layers.catch) { c.strokeStyle = M.catch; c.lineWidth = 0.5 / k; c.stroke(P2.all); }
    if (layers.rivers) P2.riv.forEach((r: any) => { c.strokeStyle = r.cls === 0 ? M.riv0 : M.riv; c.lineWidth = (RW[r.cls] * Math.sqrt(k)) / k; c.stroke(r.p); });
    if (layers.catch) { c.strokeStyle = M.divide; c.lineWidth = 1.15 / k; Object.values(P2.div).forEach((p: any) => c.stroke(p)); }
    this.baseT = zt; this.baseDirty = false;
  }
  private catchAt(ev: MouseEvent) {
    const P2 = this.P2;
    if (!P2 || !P2.catch || !this.st.layers().catch) return -1;
    const r = (this.svg.node() as Element).getBoundingClientRect();
    const [x, y] = this.zt.invert([ev.clientX - r.left, ev.clientY - r.top]);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < P2.catch.length; i++) {
      const b = P2.catchBB[i];
      if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
      if (this.ctx.isPointInPath(P2.catch[i], x, y, 'evenodd')) return i;
    }
    return -1;
  }
  private setHover(i: number) { if (i === this.hoverId) return; this.hoverId = i; this.hoverRiv = i >= 0 ? this.buildHoverRivers(i) : null; this.scheduleDraw(); }

  // ── intro: zoom to the Baltic, choose N / P, interpolated years ──
  private pctAt(nut: string, b: string, f: number) { const i0 = Math.floor(f), i1 = Math.min(this.data.NY - 1, i0 + 1); return lerp(this.data.pct(nut, 'norm', b, i0), this.data.pct(nut, 'norm', b, i1), f - i0); }
  private paintOV() {
    const sc = this.st.scales();
    INDS.forEach((k, j) => this.ovBasins[j].attr('fill', (x: any) => sc.pScale(this.data.pct(k, 'norm', x.id, this.data.NY - 1))));
  }
  private paintBasins(nut: string, f: number) {
    const s = this.st, T = this.i18n.t(), sc = s.scales();
    this.basinSel.attr('fill', (x: any) => sc.pScale(this.pctAt(nut, x.id, f)));
    this.labelSel.select('.blabel__name').text((x: any) => T.basins[x.id]);
    this.labelSel.select('.blabel__val').text((x: any) => s.fmtP(this.pctAt(nut, x.id, f)));
  }
  private baltTransform() {
    const W = innerWidth, H = innerHeight, [[x0, y0], [x1, y1]] = this.path.bounds(this.data.GEO);
    const top = 70, bot = W <= 640 ? 230 : 190, side = W <= 640 ? 40 : 60;
    const k = Math.min((W - 2 * side) / (x1 - x0), (H - top - bot) / (y1 - y0));
    return d3.zoomIdentity.translate(W / 2 - (k * (x0 + x1)) / 2, top + (H - top - bot) / 2 - (k * (y0 + y1)) / 2).scale(k);
  }
  private startIntro() {
    const s = this.st, d = this.data;
    cancelAnimationFrame(this.raf); this.svg.interrupt(); this.finishReveal();
    this.savedView = s.view();
    s.view.set('inputs'); s.comp.set('norm'); s.yi.set(d.NY - 1); s.clearSelection(); s.introPick.set(null); s.split.set(50);
    this.framed = false;
    this.layout();
    this.paintOV();
    const T1 = this.baltTransform();
    if (this.reduce) { this.svg.call(this.zoom.transform as any, T1); this.framed = true; return; }
    const W = innerWidth, H = innerHeight, k0 = T1.k * 0.42, cx = (W / 2 - T1.x) / T1.k, cy = (H / 2 - T1.y) / T1.k;
    this.svg.call(this.zoom.transform as any, d3.zoomIdentity.translate(W / 2 - k0 * cx, H / 2 - k0 * cy).scale(k0));
    this.svg.transition().delay(250).duration(2400).ease(d3.easeCubicInOut).call(this.zoom.transform as any, T1).on('end', () => { this.framed = true; });
  }
  // basin labels rise together from an invisible floor just below each label, then the years start
  private hideLabelsForReveal() {
    const fs = 12 / (this.zt.k || 1);
    d3.select('#labelFloorRect').attr('x', -30 * fs).attr('y', -6 * fs).attr('width', 60 * fs).attr('height', 7.65 * fs);
    this.labelSel.attr('clip-path', 'url(#labelFloor)').select('.blabel__in').interrupt('rise').attr('transform', `translate(0,${2.9 * fs})`);
  }
  private finishReveal() { this.labelSel.attr('clip-path', null).select('.blabel__in').interrupt('rise').attr('transform', null); }
  private revealLabels(done: () => void) {
    if (this.reduce) { this.finishReveal(); done(); return; }
    (this.labelSel.select('.blabel__in').transition('rise').delay(150).duration(650).ease(d3.easeCubicOut).attr('transform', 'translate(0,0)') as any)
      .end().then(() => { this.finishReveal(); if (this.st.phase() === 'reveal') done(); }).catch(() => { /* interrupted */ });
  }
  private afterPick(k: 'N' | 'P') {
    const s = this.st;
    if (s.phase() !== 'choose') return;
    s.phase.set('reveal'); // guards recolor from repainting the basins
    s.setInd(k);
    this.basinSel.interrupt();
    this.paintBasins(k, 0);
    this.hideLabelsForReveal();
    this.revealLabels(() => this.runYears());
  }
  private runYears() {
    const s = this.st, NY = this.data.NY, dur = (NY - 1) * 500, t0 = performance.now();
    s.introF.set(0);
    s.phase.set('years');
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur), f = p * (NY - 1);
      this.paintBasins(s.ind(), f);
      s.introF.set(f);
      if (p < 1 && s.phase() === 'years') this.raf = requestAnimationFrame(tick);
      else if (s.phase() === 'years') setTimeout(() => this.endIntro(), 700);
    };
    this.raf = requestAnimationFrame(tick);
  }
  private endIntro() {
    const s = this.st;
    if (s.phase() === 'off' || s.phase() === 'wait') return;
    cancelAnimationFrame(this.raf);
    this.finishReveal();
    if (!s.introPick()) s.introPick.set(s.ind());
    s.view.set(this.savedView);
    s.setYear(this.data.NY - 1);
    s.phase.set('off');
    this.svg.interrupt();
    this.layout();
    this.svg.call(this.zoom.transform as any, this.baltTransform());
    requestAnimationFrame(() => {
      this.svg.transition().duration(this.reduce ? 0 : 1400).ease(d3.easeCubicInOut).call(this.zoom.transform as any, d3.zoomIdentity);
      setTimeout(() => this.relayoutKeepView(), this.reduce ? 0 : 1500);
    });
  }
}
