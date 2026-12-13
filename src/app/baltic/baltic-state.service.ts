import { Injectable, computed, inject, signal } from '@angular/core';
import * as d3 from 'd3';
import { ThemeService } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { BalticDataService, Comp, Nut } from './baltic-data.service';

export type View = 'inputs' | 'eqrs' | 'er';
export type Scope = 'all' | 'os' | 'coast';
export const VIEWS: View[] = ['inputs', 'eqrs', 'er'];
export const CLASSES = ['High', 'Good', 'Moderate', 'Poor', 'Bad'];

// Palettes from the prototype; `accent` is read from the design tokens at runtime.
const THEMES = {
  light: { ramp: ['#075985', '#7dd3fc', '#d5dce5', '#f2b263', '#991b1b'], pramp: ['#2b6a8f', '#9cc8e3', '#dfe4ea', '#eec08a', '#b4532f'],
    cls: { High: '#075985', Good: '#38bdf8', Moderate: '#f2b263', Poor: '#d37400', Bad: '#991b1b' },
    map: { dim: '#e2e8f0', land: '#ffffff', landLine: '#cfd8e3', lakes: '#dde6ee', catch: 'rgba(15,23,42,.14)', divide: 'rgba(15,23,42,.5)', riv0: 'rgba(2,132,199,.32)', riv: 'rgba(2,132,199,.55)', hovRiv: '#075985', accentFill: 'rgba(211,116,0,.16)', selFill: 'rgba(211,116,0,.07)' } },
  dark: { ramp: ['#7dd3fc', '#0284c7', '#3f4650', '#d37400', '#f87171'], pramp: ['#94c6e0', '#3a7ca0', '#3f4650', '#a96a30', '#d4877a'],
    cls: { High: '#7dd3fc', Good: '#0284c7', Moderate: '#b86300', Poor: '#e6922e', Bad: '#f87171' },
    map: { dim: '#2a2f36', land: '#1a1a1a', landLine: '#2e2e2e', lakes: '#111316', catch: 'rgba(255,255,255,.09)', divide: 'rgba(255,255,255,.42)', riv0: 'rgba(56,189,248,.28)', riv: 'rgba(56,189,248,.55)', hovRiv: '#bae6fd', accentFill: 'rgba(230,146,46,.2)', selFill: 'rgba(230,146,46,.09)' } }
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
  readonly data = inject(BalticDataService);

  readonly view = signal<View>((VIEWS as string[]).includes(store.get('view') ?? '') ? (store.get('view') as View) : 'inputs');
  readonly ind = signal<Nut>(store.get('ind') === 'P' ? 'P' : 'N');
  readonly comp = signal<Comp>('norm');
  readonly scope = signal<Scope>('all');
  readonly yi = signal(0); // set to the latest year once the data is loaded
  readonly playing = signal(false);
  readonly basin = signal<string | null>(null);
  readonly unit = signal<string | null>(null);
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

  readonly isInputs = computed(() => this.view() === 'inputs');

  readonly scales = computed(() => {
    const th = THEMES[this.theme.mode()];
    return {
      cls: th.cls as Record<string, string>,
      map: { ...th.map, accent: this.theme.getTokenColor('accent', '#d37400') },
      erScale: d3.scaleLinear<string>().domain([0.6, 0.8, 1, 1.4, 2.0]).range(th.ramp).interpolate(d3.interpolateLab as any).clamp(true),
      pScale: d3.scaleLinear<string>().domain([-80, -40, 0, 40, 80]).range(th.pramp).interpolate(d3.interpolateLab as any).clamp(true)
    };
  });

  private timer: ReturnType<typeof setInterval> | null = null;

  setView(v: View) {
    if (v === this.view()) return;
    this.stop();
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
  /** Replays the intro (Settings popup action). */
  restartIntro() {
    if (this.phase() !== 'off') return;
    this.stop();
    this.clearSelection();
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
  clearSelection() { this.unit.set(null); this.basin.set(null); }
  toggleLayer(k: 'catch' | 'rivers') { this.layers.update(l => ({ ...l, [k]: !l[k] })); }

  play() {
    if (this.yi() >= this.data.NY - 1) this.setYear(0);
    this.playing.set(true);
    this.timer = setInterval(() => {
      if (this.yi() >= this.data.NY - 1) { this.stop(); return; }
      this.setYear(this.yi() + 1);
      if (this.yi() >= this.data.NY - 1) this.stop();
    }, 650);
  }
  stop() {
    this.playing.set(false);
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
  togglePlay() { this.playing() ? this.stop() : this.play(); }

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
