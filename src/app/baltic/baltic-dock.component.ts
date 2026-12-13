import { Component, computed, inject } from '@angular/core';
import * as d3 from 'd3';
import { BookOpen, ChevronLeft, ChevronRight, LocateFixed, LucideAngularModule, Pause, Play } from 'lucide-angular';
import {
  BadgeComponent, ButtonComponent, PopupService, SwitcherComponent, SwitcherOption, TimelineMarker,
  TimelineSliderComponent, ToggleComponent
} from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { BalticDataService, COMPS, INDS } from './baltic-data.service';
import { BalticStateService, CLASSES, Scope } from './baltic-state.service';
import { GlossaryComponent } from './glossary.component';

/** Bottom dock: transport, indicator/component/scope switchers, layers, timeline and legend. */
@Component({
  selector: 'app-baltic-dock',
  standalone: true,
  imports: [LucideAngularModule, BadgeComponent, ButtonComponent, SwitcherComponent, TimelineSliderComponent, ToggleComponent],
  templateUrl: './baltic-dock.component.html',
  styleUrl: './baltic-dock.component.scss'
})
export class BalticDockComponent {
  readonly i18n = inject(I18nService);
  readonly st = inject(BalticStateService);
  readonly data = inject(BalticDataService);
  private readonly popup = inject(PopupService);

  readonly icons = { prev: ChevronLeft, next: ChevronRight, play: Play, pause: Pause, reset: LocateFixed, book: BookOpen };
  readonly OK = 'var(--color-success-700)';

  readonly indOptions = computed<SwitcherOption<string>[]>(() => INDS.map(k => ({ value: k, label: this.i18n.t().ind[k] })));
  readonly compOptions = computed<SwitcherOption<string>[]>(() => COMPS.map(k => ({ value: k, label: this.i18n.t().comp[k], tooltip: this.i18n.t().compLong[k] })));
  readonly scopeOptions = computed<SwitcherOption<string>[]>(() => (['all', 'os', 'coast'] as Scope[]).map(k => ({ value: k, label: this.i18n.t().scope[k] })));

  /** Every 5th year plus the ends (an end replaces a 5th year closer than 3 years). */
  readonly markers = computed<TimelineMarker[]>(() => {
    const ys = this.data.YEARS, last = ys[ys.length - 1];
    const marks = [...new Set(ys.filter(y => y % 5 === 0).concat([ys[0], last]))].sort((a, b) => a - b)
      .filter(y => y === last || last - y >= 3 || y % 5 !== 0);
    return marks.map(y => ({ id: String(y), value: ys.indexOf(y), label: String(y), active: ys.indexOf(y) === this.st.yi() }));
  });

  readonly frameLabel = computed(() => (this.st.isInputs() ? String(this.data.YEARS[this.st.yi()]) : '2016–2021'));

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

  onSlide(v: number) { this.st.stop(); this.st.setYear(Math.round(v)); }
  onMarker(m: TimelineMarker) { this.st.stop(); this.st.setYear(m.value); }
  step(d: number) { this.st.stop(); this.st.setYear(this.st.yi() + d); }
  onComp(v: string | undefined) { this.st.comp.set(v as any); }
  onScope(v: string | undefined) { this.st.scope.set(v as Scope); }

  openGlossary() {
    this.popup.open({
      id: 'glossary',
      title: computed(() => this.i18n.t().popTitle),
      component: GlossaryComponent,
      size: 'lg',
      actions: [{ label: computed(() => this.i18n.t().close), variant: 'default' }]
    });
  }
}
