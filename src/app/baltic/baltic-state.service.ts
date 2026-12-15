import { Injectable, computed, inject, signal } from '@angular/core';
import * as d3 from 'd3';
import { BreakpointService, ThemeService } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { BalticDataService, Comp, Nut } from './baltic-data.service';

export type View = 'inputs' | 'eqrs' | 'er';
export type Scope = 'all' | 'os' | 'coast';
export const VIEWS: View[] = ['inputs', 'eqrs', 'er'];
export const CLASSES = ['High', 'Good', 'Moderate', 'Poor', 'Bad'];

// Palettes expressed as design-system colour tokens (`--color-<token>`), resolved at runtime so they follow the active theme.
const THEMES = {
  light: {
    ramp: ['info-800', 'info-300', 'neutral-300', 'warning-300', 'danger-800'],
    pramp: ['info-700', 'info-200', 'neutral-200', 'warning-200', 'warning-700'],
    cls: { High: 'info-800', Good: 'info-400', Moderate: 'warning-300', Poor: 'warning-500', Bad: 'danger-800' },
    map: { dim: 'surface-muted-strong', land: 'panel-bg-solid', landLine: 'neutral-300', lakes: 'map-bg', hovRiv: 'info-800' },
    // [token, alpha]
    alpha: { catch: ['neutral-900', 0.14], divide: ['neutral-900', 0.5], riv0: ['info-600', 0.32], riv: ['info-600', 0.55], accentFill: ['accent', 0.16], selFill: ['accent', 0.07] }
  },
  dark: {
    ramp: ['info-300', 'info-600', 'neutral-600', 'warning-500', 'danger-400'],
    pramp: ['info-200', 'info-700', 'neutral-600', 'warning-600', 'danger-300'],
    cls: { High: 'info-300', Good: 'info-600', Moderate: 'warning-600', Poor: 'warning-400', Bad: 'danger-400' },
    map: { dim: 'surface-muted-strong', land: 'panel-bg-solid', landLine: 'surface-muted-strong', lakes: 'map-bg', hovRiv: 'info-200' },
    alpha: { catch: ['text-bright', 0.09], divide: ['text-bright', 0.42], riv0: ['info-400', 0.28], riv: ['info-400', 0.55], accentFill: ['accent', 0.2], selFill: ['accent', 0.09] }
  }
};

const store = {
  get: (k: string) => { try { return localStorage.getItem('eutrophication.' + k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem('eutrophication.' + k, v); } catch { /* unavailable */ } }
};

/** All UI state as signals, plus theme-dependent colour scales and number formatting. */
@Injectable({ providedIn: 'root' })
export class BalticStateService {
  private readonly i18n = inject(I18nService);
  private readonly theme = inject(ThemeService);
  private readonly bp = inject(BreakpointService);
  readonly data = inject(BalticDataService);

  readonly view = signal<View>((VIEWS as string[]).includes(store.get('view') ?? '') ? (store.get('view') as View) : 'inputs');
  readonly ind = signal<Nut>(store.get('ind') === 'P' ? 'P' : 'N');
  readonly comp = signal<Comp>('norm');
  readonly scope = signal<Scope>('all');
  readonly yi = signal(0); // set to the latest year once the data is loaded
  readonly basin = signal<string | null>(null);
  readonly unit = signal<string | null>(null);
  /** Screen position of the clicked map point the pin card hangs from (kept current by the map's zoom handler). */
  readonly pin = signal<{ x: number; y: number } | null>(null);
  readonly layers = signal({ catch: false, rivers: false });
  /** Catchment/river data status, owned by the map component. */
  readonly catchStatus = signal<'loading' | 'ready' | 'error'>('loading');
  /** Per-basin catchment stats, filled by the map component once catchments load. */
  readonly catchStats = signal<Record<string, { area: number; rivers: number; top: { name: string }[] }>>({});

  /** Intro flow: wait (splash) -> choose (split screen) -> reveal (labels rise) -> years (animation) -> off. */
  readonly phase = signal<'wait' | 'choose' | 'reveal' | 'years' | 'off'>('wait');
  readonly introPick = signal<Nut | null>(null);
  readonly introLean = signal<Nut | null>(null);
  /** Fractional year index while the intro animation runs. */
  readonly introF = signal(0);
  /** Bumped to skip the running intro. */
  readonly skipIntro = signal(0);
  readonly split = signal(50);
  /** Bumped by the dock to recentre the map. */
  readonly resetZoom = signal(0);
  /** True while the map is zoomed or panned away from its default framing (drives the re-centre control). */
  readonly viewChanged = signal(false);

  readonly isInputs = computed(() => this.view() === 'inputs');
  /** Status views on mobile show the element symbols (N / P) instead of the full indicator names. */
  readonly useShortInd = computed(() => !this.isInputs() && this.bp.mobile());
  /** Indicator name for visible text: "N"/"P" on mobile status views, otherwise "Nitrogen"/"Phosphorus". */
  indName(k: Nut): string { const T = this.i18n.t(); return this.useShortInd() ? T.indShort[k] : T.ind[k]; }
  /** Long indicator name ("Total nitrogen") for visible text: "N"/"P" on mobile status views. */
  indLongName(k: Nut): string { const T = this.i18n.t(); return this.useShortInd() ? T.indShort[k] : T.indLong[k]; }

  readonly scales = computed(() => {
    const th = THEMES[this.theme.mode()];
    const tok = (t: string) => this.theme.getTokenColor(t, '#808080');
    const withAlpha = ([t, a]: (string | number)[]) => { const c = d3.color(tok(t as string)); return c ? c.copy({ opacity: a as number }).formatRgb() : tok(t as string); };
    const al = th.alpha as Record<string, (string | number)[]>;
    const cls: Record<string, string> = {};
    for (const [k, t] of Object.entries(th.cls)) cls[k] = tok(t);
    const m = th.map;
    return {
      cls,
      map: {
        dim: tok(m.dim), land: tok(m.land), landLine: tok(m.landLine), lakes: tok(m.lakes), hovRiv: tok(m.hovRiv),
        catch: withAlpha(al['catch']), divide: withAlpha(al['divide']), riv0: withAlpha(al['riv0']), riv: withAlpha(al['riv']),
        accentFill: withAlpha(al['accentFill']), selFill: withAlpha(al['selFill']),
        accent: tok('accent')
      },
      erScale: d3.scaleLinear<string>().domain([0.6, 0.8, 1, 1.4, 2.0]).range(th.ramp.map(tok)).interpolate(d3.interpolateLab as any).clamp(true),
      pScale: d3.scaleLinear<string>().domain([-80, -40, 0, 40, 80]).range(th.pramp.map(tok)).interpolate(d3.interpolateLab as any).clamp(true)
    };
  });


  setView(v: View) {
    if (v === this.view()) return;
    this.view.set(v);
    store.set('view', v);
    this.clearSelection();
  }
  setInd(k: Nut) {
    if (k === this.ind()) return;
    this.ind.set(k);
    store.set('ind', k);
  }
  setYear(i: number) { this.yi.set(Math.max(0, Math.min(this.data.NY - 1, i))); }
  pickNutrient(k: Nut) {
    if (this.introPick()) return;
    this.introPick.set(k);
    this.introLean.set(null);
    this.split.set(k === 'N' ? 100 : 0);
  }
  /** Replays the intro (header restart button). */
  restartIntro() {
    if (this.phase() !== 'off') return;
    this.clearSelection();
    // start from an uncluttered map: hide catchments and rivers
    this.layers.set({ catch: false, rivers: false });
    this.introPick.set(null);
    this.introLean.set(null);
    this.split.set(50);
    this.phase.set('choose');
  }
  lean(k: Nut | null) {
    if (this.introPick()) return;
    this.introLean.set(k);
    this.split.set(k === 'N' ? 58 : k === 'P' ? 42 : 50);
  }
  clearSelection() { this.unit.set(null); this.basin.set(null); this.pin.set(null); }
  toggleLayer(k: 'catch' | 'rivers') { this.layers.update(l => ({ ...l, [k]: !l[k] })); }


  inScope(u: any): boolean {
    const s = this.scope();
    return s === 'all' || (s === 'os' ? u.os : !u.os);
  }

  // ── formatting by UI language ──
  private loc() { return this.i18n.lang() === 'pl' ? 'pl-PL' : 'en-GB'; }
  fmt = (v: number | null | undefined, d = 2) =>
    v == null ? this.i18n.t().noData : v.toLocaleString(this.loc(), { minimumFractionDigits: d, maximumFractionDigits: d });
  fmtT = (v: number) => Math.round(v).toLocaleString(this.loc());
  fmtP = (v: number) => { const r = Math.round(v); return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r) + '%'; };
  localeNum = (v: number) => v.toLocaleString(this.loc());
}
