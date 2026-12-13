import { Component, computed, inject, signal } from '@angular/core';
import { SwitcherComponent } from '@kmd/design-system';
import { GlossaryComponent } from './glossary.component';
import { I18nService } from '../core/i18n/i18n.service';

// Same order as `sources.refs` in the dictionaries.
// One or more links per reference (HOLAS 3: N and P records).
const REF_URLS: string[][] = [
  ['https://indicators.helcom.fi/'],
  ['https://dce2.au.dk/pub/TR33.pdf'],
  ['https://dce2.au.dk/pub/TR224.pdf'],
  ['https://helcom.fi/publications/helcom-eutrophication-assessment-manual/'],
  ['https://metadata.helcom.fi/geonetwork/srv/eng/catalog.search#/metadata/2b2d54ae-192e-4daf-87b5-47102feee807', 'https://metadata.helcom.fi/geonetwork/srv/eng/catalog.search#/metadata/22b6cfaa-e64f-4cc6-b5ec-a9a05b2aa359'],
  ['https://www.hydrosheds.org/']
];

/** Data sources and references, shown inside the PopupService dialog. */
@Component({
  selector: 'app-sources',
  standalone: true,
  imports: [SwitcherComponent, GlossaryComponent],
  template: `
    @let S = i18n.t().sources;
    <app-switcher class="tabs" size="sm" [fullWidth]="true" [ariaLabel]="i18n.t().popTitle" [options]="tabs()" [value]="tab()" (valueChange)="tab.set($any($event))"></app-switcher>
    @if (tab() === 'glossary') { <app-glossary></app-glossary> } @else {
    <p class="intro">{{ S.intro }}</p>
    <h3>{{ S.dataH }}</h3>
    <dl>
      @for (r of S.rows; track r.layer) {
        <dt>{{ r.layer }}</dt>
        <dd>{{ r.dataset }}<br><span class="meta">{{ r.provider }}@if (r.period !== '—') { · {{ r.period }} }</span></dd>
      }
    </dl>
    <h3>{{ S.readH }}</h3>
    <p class="callout">{{ S.read }}</p>
    <h3>{{ S.refsH }}</h3>
    <ul>
      @for (ref of S.refs; track $index) {
        <li>{{ ref }} @for (u of urls[$index]; track u) { <a [href]="u" target="_blank" rel="noopener noreferrer">{{ u }}</a> }</li>
      }
    </ul>
    }
  `,
  styleUrl: './sources.component.scss'
})
export class SourcesComponent {
  readonly i18n = inject(I18nService);
  readonly urls = REF_URLS;
  readonly tab = signal<'sources' | 'glossary'>('sources');
  readonly tabs = computed(() => [
    { value: 'sources', label: this.i18n.t().sources.title },
    { value: 'glossary', label: this.i18n.t().glossary }
  ]);
}
