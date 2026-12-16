import { Component, ElementRef, OnDestroy, afterNextRender, effect, inject, input, untracked, viewChild } from '@angular/core';
import * as d3 from 'd3';
import { DomSanitizer } from '@angular/platform-browser';
import { TooltipService } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { BalticDataService, INDS, REF } from './baltic-data.service';
import { BalticStateService } from './baltic-state.service';
import { tipHtml } from './baltic-tips';

/** Baltic series line chart with reference band, current-year marker and hover crosshair. */
@Component({
  selector: 'app-series-chart',
  standalone: true,
  // also the year picker: focusable slider, arrows/Home/End move the year (replaces the timeline slider's keyboard access)
  template: `<svg #svg tabindex="0" role="slider" [attr.aria-label]="i18n.t().slider" [attr.aria-valuemin]="data.YEARS[0]"
    [attr.aria-valuemax]="data.YEARS[data.NY - 1]" [attr.aria-valuenow]="data.YEARS[st.yi()]" (keydown)="onKey($event)"></svg>`,
  styles: `
    :host { display: block; width: 100%; }
    svg { display: block; width: 100%; border-radius: 4px; touch-action: pan-y; } /* horizontal drags scrub, vertical still scrolls */
    svg:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }
    :host ::ng-deep .ax text, :host ::ng-deep .reflbl { font-family: var(--font-family-mono); font-size: 10px; fill: var(--color-text-dim); }
  `
})
export class SeriesChartComponent implements OnDestroy {
  readonly nut = input.required<string>();
  readonly comp = input.required<string>();
  readonly basin = input.required<string>();
  readonly height = input(140);
  /** Plot N and P together as % vs the reference period: the selected one green (N) or blue (P), the other grey. */
  readonly compare = input(false);
  /** Hover/tap popup with the year's values; the dock timeline turns it off. */
  readonly popup = input(true);

  private readonly svgRef = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly i18n = inject(I18nService);
  readonly data = inject(BalticDataService);
  readonly st = inject(BalticStateService);
  private readonly tip = inject(TooltipService);
  private readonly san = inject(DomSanitizer);
  private ro?: ResizeObserver;
  private width = 0;
  private scrubbing = false;

  constructor() {
    effect(() => {
      this.nut(); this.comp(); this.basin(); this.height(); this.compare(); this.popup(); this.st.yi(); this.i18n.lang(); this.st.scales();
      untracked(() => this.draw());
    });
    afterNextRender(() => {
      this.ro = new ResizeObserver(() => {
        const w = this.host.nativeElement.clientWidth;
        if (w !== this.width) { this.width = w; this.draw(); }
      });
      this.ro.observe(this.host.nativeElement);
    });
  }
  onKey(e: KeyboardEvent) {
    const yi = this.st.yi(), to = ({ ArrowLeft: yi - 1, ArrowDown: yi - 1, ArrowRight: yi + 1, ArrowUp: yi + 1, Home: 0, End: this.data.NY - 1 } as Record<string, number>)[e.key];
    if (to !== undefined) { e.preventDefault(); this.st.setYear(to); }
  }
  ngOnDestroy() { this.ro?.disconnect(); this.tip.hide(); }

  private draw() {
    const { YEARS, NY, INPUTS } = this.data;
    const st = this.st, T = this.i18n.t(), nut = this.nut(), comp = this.comp(), b = this.basin(), H = this.height();
    const W = this.host.nativeElement.clientWidth || 300, m = { l: 44, r: 10, t: 10, b: 20 };
    const s = d3.select(this.svgRef().nativeElement).attr('width', W).attr('height', H);
    s.selectAll('*').remove();
    const cmp = this.compare(), yi = st.yi(), tons = (k: string): number[] => INPUTS[k][comp][b];
    const pcts = (k: string) => { const r = this.data.refMean(k, comp, b); return tons(k).map(v => (v / r - 1) * 100); };
    // compare: N and P differ ~40× in tonnes, so both are drawn as % vs the reference period (0 = reference)
    const series = cmp ? INDS.map(k => ({ k, v: pcts(k) })).sort(a => (a.k === nut ? 1 : -1)) : [{ k: nut, v: tons(nut) }];
    const data = series[series.length - 1].v, ref = cmp ? 0 : this.data.refMean(nut, comp, b);
    const all = series.flatMap(l => l.v);
    const x = d3.scaleLinear().domain([YEARS[0], YEARS[NY - 1]]).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain(cmp ? [Math.min(0, d3.min(all)!), Math.max(0, d3.max(all)!)] : [0, d3.max(data)! * 1.08]).nice(4).range([H - m.b, m.t]);
    s.append('rect').attr('x', x(REF[0])).attr('width', x(REF[1]) - x(REF[0])).attr('y', m.t).attr('height', H - m.t - m.b).attr('fill', 'var(--color-surface-muted)').attr('opacity', 0.8);
    s.append('g').attr('class', 'ax').attr('transform', `translate(${m.l - 6},0)`)
      .call(d3.axisLeft(y).ticks(4).tickSize(0).tickFormat(v => cmp ? st.fmtP(+v) : (+v >= 1000 ? st.localeNum(+v / 1000) + 'k' : st.localeNum(+v))))
      .call(g => g.select('.domain').remove());
    s.append('g').selectAll('line').data(y.ticks(4)).join('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', d => y(d)).attr('y2', d => y(d)).attr('stroke', 'var(--color-line)');
    s.append('g').attr('class', 'ax').attr('transform', `translate(0,${H - m.b + 4})`)
      .call(d3.axisBottom(x).tickValues(W < 260 ? [YEARS[0], 2010, YEARS[NY - 1]] : [1995, 2000, 2005, 2010, 2015, 2020]).tickFormat(d => String(d)).tickSize(0))
      .call(g => g.select('.domain').remove());
    s.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(ref)).attr('y2', y(ref)).attr('stroke', 'var(--color-text-dim)').attr('stroke-dasharray', '3 3');
    s.append('text').attr('class', 'reflbl').attr('x', x(REF[0]) + 3).attr('y', m.t + 9).text(W < 260 ? '' : T.refPeriod);
    const last = NY - 1;
    for (const l of series) {
      const on = l.k === nut, color = !cmp ? 'var(--color-text-desc)' : !on ? 'var(--color-text-dim)' : l.k === 'N' ? 'var(--color-success)' : 'var(--color-info)'; // N green, P blue, as on the landing
      s.append('path').attr('d', d3.line<number>().x((_, i) => x(YEARS[i])).y(d => y(d))(l.v)!).attr('fill', 'none').attr('stroke', color)
        .attr('stroke-width', on ? 2 : 1.5).attr('opacity', on ? 1 : 0.45).attr('stroke-linejoin', 'round');
      if (cmp) s.append('text').attr('class', 'reflbl').attr('x', x(YEARS[last]) - 2).attr('y', y(l.v[last]) - 9)
        .attr('text-anchor', 'end').style('fill', color)
        .style('paint-order', 'stroke').style('stroke', 'var(--color-panel-bg-solid)').style('stroke-width', '3px').style('stroke-linejoin', 'round') // halo keeps the label readable over the lines
        .attr('opacity', on ? 1 : 0.7).text(T.ind[l.k as keyof typeof T.ind]);
    }
    const cur = s.append('g');
    cur.append('line').attr('x1', x(YEARS[yi])).attr('x2', x(YEARS[yi])).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', 'var(--color-accent)').attr('opacity', 0.6);
    cur.append('circle').attr('cx', x(YEARS[yi])).attr('cy', y(data[yi])).attr('r', 5).attr('fill', st.scales().pScale(this.data.pct(nut, comp, b, yi))).attr('stroke', 'var(--color-panel-bg-solid)').attr('stroke-width', 2);
    const hov = s.append('g').style('display', 'none');
    hov.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', 'var(--color-line-strong)');
    hov.append('circle').attr('r', 4).attr('fill', 'var(--color-text-desc)').attr('stroke', 'var(--color-panel-bg-solid)').attr('stroke-width', 2);
    const idx = (ev: MouseEvent) => Math.max(0, Math.min(NY - 1, Math.round(x.invert(d3.pointer(ev)[0]) - YEARS[0])));
    // crosshair + tooltip for year index i; touch has no mouseleave to dismiss it, so it gets the close button
    const peek = (i: number, ev: PointerEvent | MouseEvent, touch = false) => {
      hov.style('display', null);
      hov.select('line').attr('x1', x(YEARS[i])).attr('x2', x(YEARS[i]));
      hov.select('circle').attr('cx', x(YEARS[i])).attr('cy', y(data[i]));
      if (!this.popup()) return;
      const chg = (k: string) => st.fmtP(this.data.pct(k, comp, b, i)), col: Record<string, string> = { N: 'var(--color-success)', P: 'var(--color-info)' };
      const html = tipHtml(`${YEARS[i]} · ${T.basins[b]}`, [(T.comp as any)[comp], ...(cmp ? [`% ${T.vsRef}`] : [])], cmp
        ? INDS.map(k => ({ i: 'value', l: T.ind[k as keyof typeof T.ind], v: `${st.fmtT(tons(k)[i])} ${T.tpy} · ${chg(k)}`, sw: col[k] }))
        : [{ i: 'value', l: T.bfields.value, v: `${st.fmtT(data[i])} ${T.tpy}` }, { i: 'chg', l: T.vsRef, v: chg(nut) }]);
      this.tip.show('', ev.clientX, ev.clientY - 16, 'top', 0, { html: this.san.bypassSecurityTrustHtml(`<div class="chart-tip">${html}</div>`), interactive: touch, closable: touch }); // html comes from tipHtml, which escapes all data
    };
    s.append('rect').attr('x', m.l).attr('width', W - m.l - m.r).attr('y', m.t).attr('height', H - m.t - m.b).attr('fill', 'transparent').style('cursor', 'pointer')
      // pointer events, not mouse: a tap's emulated mousemove would re-show the tip without its touch auto-hide
      .on('pointermove', (ev: PointerEvent) => { if (ev.pointerType === 'mouse') peek(idx(ev), ev); })
      .on('pointerleave', (ev: PointerEvent) => { if (ev.pointerType === 'mouse') { hov.style('display', 'none'); this.tip.hide(); } });
    // scrub: handlers sit on the <svg>, which survives the redraw each year change, so pointer capture holds through the drag
    s.on('pointerdown', (ev: PointerEvent) => {
      if (ev.button !== 0) return;
      (ev.currentTarget as SVGSVGElement).setPointerCapture(ev.pointerId);
      this.scrubbing = true; if (ev.pointerType === 'mouse') this.tip.hide(); else peek(idx(ev), ev, true);
      st.setYear(idx(ev));
    })
      .on('pointermove', (ev: PointerEvent) => { if (!this.scrubbing) return; if (ev.pointerType !== 'mouse') peek(idx(ev), ev, true); st.setYear(idx(ev)); })
      .on('pointerup pointercancel', () => { this.scrubbing = false; });
  }
}
