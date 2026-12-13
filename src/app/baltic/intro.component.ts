import { Component, ElementRef, computed, effect, inject, viewChild } from '@angular/core';
import { ArrowRight, LucideAngularModule, Moon, SkipForward, Sun } from 'lucide-angular';
import { ButtonComponent, SwitcherComponent, SwitcherOption, ThemeMode, ThemeService } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { Lang } from '../core/i18n/i18n.types';
import { BalticDataService, INDS } from './baltic-data.service';
import { BalticStateService } from './baltic-state.service';

/** Entry split screen (N / P chooser), the running-years readout and the skip button. */
@Component({
  selector: 'app-baltic-intro',
  standalone: true,
  imports: [LucideAngularModule, ButtonComponent, SwitcherComponent],
  templateUrl: './intro.component.html',
  styleUrl: './intro.component.scss'
})
export class IntroComponent {
  readonly i18n = inject(I18nService);
  readonly st = inject(BalticStateService);
  readonly theme = inject(ThemeService);
  private readonly data = inject(BalticDataService);
  readonly icons = { arrow: ArrowRight, skip: SkipForward };

  private readonly dlg = viewChild<ElementRef<HTMLDialogElement>>('dlg');

  constructor() {
    // native modal dialog: inert page, focus containment and top layer; Esc is ignored (a choice is required)
    effect(() => {
      const el = this.dlg()?.nativeElement;
      // focus the dialog itself, not its first control (the theme switcher)
      if (el && !el.open) { el.showModal(); el.focus(); }
    });
  }

  readonly langOptions: SwitcherOption<string>[] = this.i18n.langs.map(l => ({ value: l, label: l.toUpperCase() }));
  setLang(l: string | undefined) { if (l) this.i18n.setLang(l as Lang); }

  readonly themeOptions = computed<SwitcherOption<ThemeMode>[]>(() => {
    const T = this.i18n.t();
    return [
      { value: 'light', label: T.themeLight, icon: Sun, tooltip: T.themeLight },
      { value: 'dark', label: T.themeDark, icon: Moon, tooltip: T.themeDark }
    ];
  });
  // same key as the Settings popup, so both stay in sync
  setTheme(m: ThemeMode | undefined) {
    if (!m) return;
    this.theme.setMode(m);
    try { localStorage.setItem('eutrophication.theme', m); } catch {}
  }

  readonly sub = computed(() => this.i18n.t().entrySub.replace('{y}', String(this.data.YEARS[this.data.NY - 1])));

  readonly halves = computed(() => {
    const T = this.i18n.t(), s = this.st, d = this.data, last = d.NY - 1, y = d.YEARS[last];
    return INDS.map(k => {
      const v = s.fmtT(d.val(k, 'norm', 'BAS', last)), p = s.fmtP(d.pct(k, 'norm', 'BAS', last));
      const note = T.entryNote.replaceAll('{y}', String(y)).replace('{v}', v).replace('{p}', p);
      return {
        k, kind: T.entryKind[k], name: T.entryName[k], note,
        short: `${y}: <b>${p}</b> <span class="nw">${T.vsRef}</span>`,
        range: `${d.YEARS[0]}–${y}`,
        aria: `${T.entryName[k]}. ${T.entryKind[k]}. ${note.replace(/<[^>]+>/g, '')}`
      };
    });
  });

  /** Live readout of the running intro animation. */
  readonly run = computed(() => {
    const s = this.st, d = this.data, f = s.introF(), nut = s.ind(), NY = d.NY;
    const i0 = Math.floor(f), i1 = Math.min(NY - 1, i0 + 1), a = f - i0;
    const lerp = (x: number, y: number) => x + (y - x) * a;
    const ser = d.YEARS.map((_, i) => d.pct(nut, 'norm', 'BAS', i));
    const SW = 300, SH = 70, pad = 5;
    const lo = Math.min(0, ...ser), hi = Math.max(0, ...ser), span = hi - lo || 1;
    const sx = (i: number) => pad + ((SW - 2 * pad) * i) / (NY - 1), sy = (v: number) => pad + (SH - 2 * pad) * (1 - (v - lo) / span);
    let path = '';
    for (let i = 0; i <= i0; i++) path += (i ? 'L' : 'M') + sx(i).toFixed(1) + ',' + sy(ser[i]).toFixed(1);
    let hx = sx(i0), hy = sy(ser[i0]);
    if (i0 < NY - 1 && a > 0) { hx = sx(i0 + a); hy = sy(lerp(ser[i0], ser[i1])); path += 'L' + hx.toFixed(1) + ',' + hy.toFixed(1); }
    return {
      year: d.YEARS[Math.round(f)], path, hx, hy, zero: sy(0), SW, SH, pad,
      pct: s.fmtP(lerp(d.pct(nut, 'norm', 'BAS', i0), d.pct(nut, 'norm', 'BAS', i1))),
      tons: s.fmtT(lerp(d.val(nut, 'norm', 'BAS', i0), d.val(nut, 'norm', 'BAS', i1)))
    };
  });
}
