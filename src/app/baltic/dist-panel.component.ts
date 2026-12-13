import { Component, computed, inject } from '@angular/core';
import { I18nService } from '../core/i18n/i18n.service';
import { BalticDataService } from './baltic-data.service';
import { BalticStateService, CLASSES } from './baltic-state.service';
import { SeriesChartComponent } from './series-chart.component';

/** Right dock panel: Baltic-wide series (inputs) or EQRS class distribution (status views). */
@Component({
  selector: 'app-dist-panel',
  standalone: true,
  imports: [SeriesChartComponent],
  templateUrl: './dist-panel.component.html',
  styleUrl: './dist-panel.component.scss'
})
export class DistPanelComponent {
  readonly i18n = inject(I18nService);
  readonly st = inject(BalticStateService);
  private readonly data = inject(BalticDataService);

  readonly vm = computed(() => {
    const T = this.i18n.t(), st = this.st, nut = st.ind(), comp = st.comp();
    if (st.isInputs()) {
      const i = st.yi();
      return {
        title: `${T.distInputs} · ${T.ind[nut]} · ${T.comp[comp].toLowerCase()}`,
        kpi: st.fmtT(this.data.val(nut, comp, 'BAS', i)),
        label: `${T.tpy} · ${st.fmtP(this.data.pct(nut, comp, 'BAS', i))} ${T.vsRef}`,
        rows: []
      };
    }
    const units = this.data.UNITS[nut].filter(u => u.a && st.inScope(u)), n = units.length || 1;
    const good = units.filter(u => u.k === 'High' || u.k === 'Good').length;
    return {
      title: `${T.distHolas} · ${T.ind[nut]} · ${T.assess}`,
      kpi: Math.round((good / n) * 100) + '%',
      label: `${T.kpiGood} (${good}/${units.length})`,
      rows: CLASSES.map(k => {
        const c = units.filter(u => u.k === k).length;
        return { name: T.classes[k as keyof typeof T.classes], n: c, w: (c / n) * 100, color: st.scales().cls[k] };
      })
    };
  });
}
