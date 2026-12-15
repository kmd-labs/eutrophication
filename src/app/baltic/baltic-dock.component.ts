import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import * as d3 from 'd3';
import { Activity, Gauge, Layers, LocateFixed, LucideAngularModule, Palette } from 'lucide-angular';
import {
  ButtonComponent, DropdownComponent, DropdownOption, SwitcherComponent, SwitcherOption } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { BalticDataService, COMPS, INDS } from './baltic-data.service';
import { BalticStateService, CLASSES, Scope, View } from './baltic-state.service';
import { SeriesChartComponent } from './series-chart.component';

/** Bottom dock: indicator switcher, Baltic-wide chart (also the year picker), legend, and the Layers dropdown (component, map layers, scope). */
@Component({
  selector: 'app-baltic-dock',
  standalone: true,
  imports: [NgTemplateOutlet, LucideAngularModule, ButtonComponent, DropdownComponent, SwitcherComponent, SeriesChartComponent],
  templateUrl: './baltic-dock.component.html',
  styleUrl: './baltic-dock.component.scss'
})
export class BalticDockComponent {
  readonly i18n = inject(I18nService);
  readonly st = inject(BalticStateService);
  readonly data = inject(BalticDataService);

  readonly icons = { reset: LocateFixed, scale: Palette };
  readonly viewIcons: Record<View, typeof Activity> = { inputs: Activity, eqrs: Layers, er: Gauge };
  readonly viewOptions = computed<DropdownOption<string>[]>(() =>
    Object.entries(this.i18n.t().views).map(([value, [label, description]]) => ({ value, label, description, icon: this.viewIcons[value as View] })));

  readonly indOptions = computed<SwitcherOption<string>[]>(() => INDS.map(k => ({ value: k, label: this.i18n.t().ind[k] })));
  readonly compOptions = computed<SwitcherOption<string>[]>(() => COMPS.map(k => ({ value: k, label: this.i18n.t().comp[k], tooltip: this.i18n.t().compLong[k] })));
  readonly scopeOptions = computed<SwitcherOption<string>[]>(() => (['all', 'os', 'coast'] as Scope[]).map(k => ({ value: k, label: this.i18n.t().scope[k] })));

  readonly kpi = computed(() => {
    const st = this.st, d = this.data, T = this.i18n.t(), i = st.yi();
    return { value: st.fmtT(d.val(st.ind(), st.comp(), 'BAS', i)), label: `${T.tpy} · ${st.fmtP(d.pct(st.ind(), st.comp(), 'BAS', i))} ${T.vsRef}` };
  });

  readonly legend = computed(() => {
    const st = this.st, sc = st.scales(), view = st.view();
    const ramp = (s: d3.ScaleLinear<string, string>, ticks: string[]) => {
      const dom = s.domain();
      const stops = d3.range(0, 1.0001, 0.1).map(p => s(dom[0] + p * (dom[dom.length - 1] - dom[0])));
      return { gradient: `linear-gradient(90deg,${stops.join(',')})`, ticks };
    };
    if (view === 'inputs') return { kind: 'ramp' as const, ...ramp(sc.pScale, ['−80%', '−40%', '0', '+40%', '+80%']) };
    if (view === 'eqrs') return { kind: 'classes' as const, items: CLASSES.map(k => ({ k, color: sc.cls[k] })) };
    return { kind: 'ramp' as const, ...ramp(sc.erScale, sc.erScale.domain().map(v => st.fmt(v, 1))) };
  });

  readonly layerToggles = computed(() => {
    const T = this.i18n.t(), m = this.st.scales().map, s = this.st.catchStatus();
    return [
      { k: 'catch' as const, label: T.layerCatch, color: m.divide },
      { k: 'rivers' as const, label: T.layerRivers, color: m.riv }
    ].map(l => ({ ...l, disabled: s !== 'ready', tip: s === 'loading' ? T.loadingCatch : s === 'error' ? T.errCatch : null }));
  });

  onComp(v: string | undefined) { this.st.comp.set(v as any); }
  onScope(v: string | undefined) { this.st.scope.set(v as Scope); }

}
