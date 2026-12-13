import { Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../core/i18n/i18n.service';

const HELCOM = 'https://metadata.helcom.fi/geonetwork/srv/eng/catalog.search#/metadata/';

/** Glossary and data sources, shown inside the PopupService dialog. */
@Component({
  selector: 'app-glossary',
  standalone: true,
  template: `
    @let T = i18n.t();
    <input type="search" [placeholder]="T.search" [attr.aria-label]="T.search" [value]="q()" (input)="q.set($any($event.target).value)" />
    @for (s of visible(); track s.h) {
      <section>
        <h3>{{ s.h }}</h3>
        <p [innerHTML]="s.p"></p>
      </section>
    }
    @if (showAttrs()) {
      <section>
        <h3>{{ T.attrHead }}</h3>
        <dl class="gloss">
          @for (g of gloss(); track g[0]) { <dt>{{ g[0] }}</dt><dd>{{ g[1] }}</dd> }
        </dl>
      </section>
    }
    @if (showSrc()) {
      <section>
        <h3>{{ T.srcHead }}</h3>
        <p>{{ T.src1 }}</p>
        <p>{{ T.src2 }}
          <a [href]="helcom + '2b2d54ae-192e-4daf-87b5-47102feee807'" target="_blank" rel="noopener">{{ T.indLong.N }}</a> ·
          <a [href]="helcom + '22b6cfaa-e64f-4cc6-b5ec-a9a05b2aa359'" target="_blank" rel="noopener">{{ T.indLong.P }}</a></p>
      </section>
    }
  `,
  styles: `
    :host { display: block; text-align: left; }
    input { width: 100%; box-sizing: border-box; height: 32px; border-radius: 9999px; border: 1px solid var(--color-line-strong);
      background: var(--color-panel-bg-solid); color: var(--color-text-main); padding: 0 14px; font: inherit; font-size: .8125rem; margin: 6px 0 10px; }
    h3 { margin: 14px 0 4px; font-size: .8125rem; color: var(--color-text-bright); }
    p { margin: 0 0 6px; font-size: .8125rem; line-height: 1.55; color: var(--color-text-desc); }
    a { color: var(--color-link-color); }
    .gloss { display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; font-size: .8125rem; margin: 0; }
    .gloss dt { font-family: var(--font-family-mono); font-weight: 600; color: var(--color-text-bright); }
    .gloss dd { margin: 0; color: var(--color-text-desc); }
  `
})
export class GlossaryComponent {
  readonly i18n = inject(I18nService);
  readonly q = signal('');
  readonly helcom = HELCOM;

  private readonly sections = computed(() => {
    const T = this.i18n.t();
    return [
      { h: T.gInputsH, p: T.gInputs },
      { h: T.gFixH, p: T.gFix },
      { h: T.gGeomH, p: T.gGeom },
      { h: T.gCatchH, p: T.gCatch },
      { h: T.gBasinsH, p: T.gBasins },
      { h: T.gHolasH, p: T.gHolas },
      { h: T.classHead, p: T.classText }
    ];
  });
  private match(text: string) { const s = this.q().trim().toLowerCase(); return !s || text.toLowerCase().includes(s); }
  readonly visible = computed(() => this.sections().filter(s => this.match(s.h + ' ' + s.p.replace(/<[^>]+>/g, ''))));
  readonly gloss = computed(() => Object.entries(this.i18n.t().gloss));
  readonly showAttrs = computed(() => this.match(this.i18n.t().attrHead + ' ' + this.gloss().flat().join(' ')));
  readonly showSrc = computed(() => this.match(this.i18n.t().srcHead + ' ' + this.i18n.t().src1 + ' ' + this.i18n.t().src2));
}
