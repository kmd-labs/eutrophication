import { Component, computed, effect, inject, untracked } from '@angular/core';
import { BadgeComponent, CardComponent, PopupService } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { BalticDataService, INDS } from './baltic-data.service';
import { BalticStateService } from './baltic-state.service';
import { SeriesChartComponent } from './series-chart.component';

const OK = 'var(--color-success-700)', BAD = 'var(--color-danger-600)', NEUTRAL = 'var(--color-neutral-500)';

/** Popup body for the selected basin (inputs view) or assessment unit (status views). */
@Component({
  selector: 'app-detail-card',
  standalone: true,
  imports: [BadgeComponent, CardComponent, SeriesChartComponent],
  templateUrl: './detail-card.component.html',
  styleUrl: './detail-card.component.scss'
})
export class DetailCardComponent {
  readonly i18n = inject(I18nService);
  readonly st = inject(BalticStateService);
  readonly data = inject(BalticDataService);
  readonly OK = OK; readonly BAD = BAD; readonly NEUTRAL = NEUTRAL;

  /** Basin view model (inputs view). */
  readonly basin = computed(() => {
    const b = this.st.basin();
    if (!this.st.isInputs() || !b) return null;
    const d = this.data, st = this.st, T = this.i18n.t(), i = st.yi(), nut = st.ind(), c = st.comp();
    const fy = d.INPUTS.flow.years.indexOf(d.YEARS[i]);
    const share = (k: string) => Math.round((d.val(nut, k, b, i) / d.val(nut, 'total', b, i)) * 100);
    const rows: [string, string][] = [
      [T.bfields.value, `${st.fmtT(d.val(nut, c, b, i))} ${T.tpy}`],
      [T.bfields.ref, `${st.fmtT(d.refMean(nut, c, b))} ${T.tpy}`],
      [T.bfields.chg, st.fmtP(d.pct(nut, c, b, i))],
      [T.bfields.water, `${st.fmtT(d.val(nut, 'water', b, i))} ${T.tpy} (${share('water')}%)`],
      [T.bfields.air, `${st.fmtT(d.val(nut, 'air', b, i))} ${T.tpy} (${share('air')}%)`],
      [T.bfields.flow, fy >= 0 ? `${st.fmtT(d.INPUTS.flow.v[b][fy])} m³/s` : T.noData]
    ];
    const cs = st.catchStats()[b];
    if (cs) rows.push([T.bArea, `${st.fmtT(cs.area)} ${T.km2}`], [T.bRivers, st.fmtT(cs.rivers)], [T.bTop, cs.top.map(g => g.name).join(', ')]);
    const cmp = INDS.map(k => {
      const p = d.pct(k, c, b, i);
      return { k, on: k === nut, color: st.scales().pScale(p), abs: `${st.fmtT(d.val(k, c, b, i))} ${T.tpy}`, p: st.fmtP(p) };
    });
    return { id: b, year: d.YEARS[i], nut, comp: c, rows, cmp };
  });

  /** Assessment unit view model (status views). */
  readonly unit = computed(() => {
    const id = this.st.unit();
    if (this.st.isInputs() || !id) return null;
    const st = this.st, T = this.i18n.t(), F = T.fields, u = this.data.BYID[st.ind()].get(id);
    const un = u.un || '';
    const rows: [string, string][] = u.a ? [
      [F.eqrs, st.fmt(u.eqrs, 3)], [F.er, st.fmt(u.er, 3)],
      [F.es, u.es != null ? `${st.fmt(u.es, 2)} ${un}` : T.noData], [F.et, u.et != null ? `${st.fmt(u.et, 2)} ${un}` : T.noData],
      [F.tc, u.tc != null ? `${st.fmt(u.tc, 0)}% · ${(T.tcCls as any)[u.tck] || u.tck}` : T.noData],
      [F.nobs, String(u.nobs ?? T.noData)], [F.period, u.pr || T.noData], [F.months, String(u.mo)], [F.depth, String(u.dp)]
    ] : [];
    const cmp = INDS.map(k => {
      const v = this.data.BYID[k].get(id);
      return { k, on: k === st.ind(), a: v.a, color: st.scales().cls[v.k], cls: (T.classes as any)[v.k], eqrs: st.fmt(v.eqrs, 2) };
    });
    return { u, rows, cmp,
      status: u.a ? (u.st === 'Achieve' ? { t: T.achieve, c: OK } : { t: T.fail, c: BAD }) : { t: T.notAssessed, c: NEUTRAL },
      country: (T.countries as any)[u.c] || u.c };
  });
}

/** Opens the design-system popup while a basin/unit is selected; call once from an injection context. */
export function bindDetailPopup() {
  const popup = inject(PopupService), st = inject(BalticStateService), i18n = inject(I18nService), data = inject(BalticDataService);
  const title = computed(() => {
    const T = i18n.t(), b = st.basin(), u = st.unit();
    return b ? T.basins[b] : u ? data.BYID[st.ind()].get(u)?.n ?? '' : '';
  });
  const subtitle = computed(() => {
    const T = i18n.t(), b = st.basin(), u = st.unit();
    if (b) return `${b} · ${T.compLong[st.comp()]}`;
    const v = u && data.BYID[st.ind()].get(u);
    return v ? `${v.id} · ${(T.countries as any)[v.c] || v.c} · ${v.b}` : '';
  });
  effect(() => {
    const sel = st.basin() ?? st.unit();
    untracked(() => {
      if (!sel) { if (popup.config()?.id === 'detail') popup.close(); return; }
      if (popup.config()?.id === 'detail') return;
      popup.open({
        id: 'detail', title, subtitle, component: DetailCardComponent, size: 'md',
        actions: [{ label: computed(() => i18n.t().close), variant: 'default' }],
        onClose: () => st.clearSelection()
      });
    });
  });
}
