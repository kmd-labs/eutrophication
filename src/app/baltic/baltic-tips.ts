/* eslint-disable @typescript-eslint/no-explicit-any */
import { I18nService } from '../core/i18n/i18n.service';
import { BalticDataService } from './baltic-data.service';
import { BalticStateService } from './baltic-state.service';

// lucide icon nodes (inline, as el-nino does)
const ICON: Record<string, string> = {
  value: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
  ref: '<path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"/>',
  chg: '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
  eqrs: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  er: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  area: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
  dis: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
  len: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  ctry: '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
  to: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
};
export const esc = (x: unknown) => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as any)[c]);
  // header (title + dim subtitle lines), divider, rows of [icon + label] … value
export function tipHtml(title: string, sub: string[], rows: { i: string; l: string; v: string; sw?: string }[]) {
  const e = esc, I = ICON;
  const row = (r: { i: string; l: string; v: string; sw?: string }) =>
    `<div class="map-tip__row"><span class="map-tip__label"><svg class="map-tip__icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${I[r.i]}</svg>${e(r.l)}</span>` +
    `<span class="map-tip__val">${r.sw ? `<i class="map-tip__sw" style="background:${e(r.sw)}"></i>` : ''}${e(r.v)}</span></div>`;
  return `<div class="map-tip"><div class="map-tip__head"><b>${e(title)}</b>${sub.map(x => `<span>${e(x)}</span>`).join('')}</div>` +
    (rows.length ? `<div class="map-tip__divider"></div><div class="map-tip__rows">${rows.map(row).join('')}</div>` : '') + `</div>`;
}

export interface TipCtx { i18n: I18nService; st: BalticStateService; data: BalticDataService }

/** Tooltip/pin HTML; `rows: false` gives the header only. */
export function basinTip({ i18n, st: s, data: d }: TipCtx, b: string, rows = true) {
  const T = i18n.t(), i = s.yi(), n = s.ind(), c = s.comp();
  return tipHtml(T.basins[b], [`${s.indLongName(n)} · ${T.comp[c].toLowerCase()} · ${d.YEARS[i]}`], !rows ? [] : [
    { i: 'value', l: T.bfields.value, v: `${s.fmtT(d.val(n, c, b, i))} ${T.tpy}` },
    { i: 'ref', l: T.bfields.ref, v: `${s.fmtT(d.refMean(n, c, b))} ${T.tpy}` },
    { i: 'chg', l: T.bfields.chg, v: s.fmtP(d.pct(n, c, b, i)) },
  ]);
}
export function unitTip({ i18n, st: s }: TipCtx, u: any, rows = true) {
  const T = i18n.t();
  if (u.gap) return tipHtml(T.gapTitle, [T.gapNote], []);
  const sub = [`${u.id} · ${(T.countries as any)[u.c] || u.c} · ${u.b}`, `${s.indLongName(s.ind())} · ${T.assess}`];
  return tipHtml(u.n, u.a ? sub : [...sub, T.notAssessed], !u.a || !rows ? [] : [
    { i: 'eqrs', l: 'EQRS', v: `${s.fmt(u.eqrs)} · ${(T.classes as any)[u.k]}`, sw: s.scales().cls[u.k] },
    { i: 'er', l: 'ER', v: s.fmt(u.er) },
  ]);
}
