import { Component, ElementRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { LucideAngularModule, X } from 'lucide-angular';
import { I18nService } from '../core/i18n/i18n.service';
import { BalticDataService } from './baltic-data.service';
import { BalticStateService } from './baltic-state.service';
import { basinTip, unitTip } from './baltic-tips';
import { DetailCardComponent } from './detail-card.component';

const W = 320, M = 12;

/** Card pinned under the clicked map point: tooltip summary, expandable into the full detail card. */
@Component({
  selector: 'app-pin-card',
  standalone: true,
  imports: [DetailCardComponent, LucideAngularModule],
  templateUrl: './pin-card.component.html',
  styleUrl: './pin-card.component.scss'
})
export class PinCardComponent {
  readonly i18n = inject(I18nService);
  readonly st = inject(BalticStateService);
  readonly data = inject(BalticDataService);
  private readonly san = inject(DomSanitizer);
  readonly closeIcon = X;
  readonly expanded = signal(false);
  readonly vw = signal(innerWidth);
  readonly vh = signal(innerHeight);

  constructor() {
    addEventListener('resize', () => { this.vw.set(innerWidth); this.vh.set(innerHeight); });
    effect(() => { this.st.basin(); this.st.unit(); untracked(() => this.expanded.set(false)); });
  }

  readonly shown = computed(() => this.st.phase() === 'off' && !!this.st.pin() && !!(this.st.basin() ?? this.st.unit()));
  /** Summary HTML; built by tipHtml, which escapes all data. */
  readonly html = computed(() => {
    const b = this.st.basin(), u = this.st.unit(), more = this.expanded();
    return this.san.bypassSecurityTrustHtml(b ? basinTip(this, b, !more) : u ? unitTip(this, this.data.BYID[this.st.ind()].get(u), !more) : '');
  });
  readonly title = computed(() => {
    const b = this.st.basin(), u = this.st.unit();
    return b ? this.i18n.t().basins[b] : u ? this.data.BYID[this.st.ind()].get(u)?.n ?? '' : '';
  });
  readonly pos = computed(() => {
    const p = this.st.pin()!, w = Math.min(W, this.vw() - 2 * M);
    const left = Math.max(M, Math.min(this.vw() - w - M, p.x - w / 2));
    return { left, width: w, top: p.y + 10, arrowX: Math.max(14, Math.min(w - 14, p.x - left)), maxH: this.vh() - p.y - 10 - M };
  });
}
