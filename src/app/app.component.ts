import { Component, computed, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Settings, BookMarked, Activity, Layers, Gauge } from 'lucide-angular';
import {
  BrandComponent,
  ButtonComponent,
  DropdownComponent,
  DropdownOption,
  PopupComponent,
  PopupService,
  SettingsPopupComponent,
  SplashComponent,
  SplashService,
  AboutService,
  ThemeService,
  TooltipComponent,
  TooltipDirective,
  BreakpointService,
  SeoService
} from '@kmd/design-system';
import { I18nService } from './core/i18n/i18n.service';
import { Lang } from './core/i18n/i18n.types';
import { BalticDataService } from './baltic/baltic-data.service';
import { BalticStateService, View } from './baltic/baltic-state.service';
import { BalticDockComponent } from './baltic/baltic-dock.component';
import { BalticMapComponent } from './baltic/baltic-map.component';
import { bindDetailPopup } from './baltic/detail-card.component';
import { DistPanelComponent } from './baltic/dist-panel.component';
import { IntroComponent } from './baltic/intro.component';
import { SourcesComponent } from './baltic/sources.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    BrandComponent,
    ButtonComponent,
    DropdownComponent,
    PopupComponent,
    SplashComponent,
      TooltipComponent,
    TooltipDirective,
    BalticDockComponent,
    BalticMapComponent,
    DistPanelComponent,
    IntroComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  readonly i18n = inject(I18nService);
  readonly bp = inject(BreakpointService);
  readonly popup = inject(PopupService);
  readonly about = inject(AboutService);
  readonly splash = inject(SplashService);
  readonly seo = inject(SeoService);
  readonly theme = inject(ThemeService);

  readonly data = inject(BalticDataService);
  readonly st = inject(BalticStateService);

  readonly settingsIcon = Settings;
  readonly sourcesIcon = BookMarked;
  private readonly viewIcons = { inputs: Activity, eqrs: Layers, er: Gauge };

  constructor() {
    bindDetailPopup();
    effect(() => {
      const t = this.i18n.t();
      this.seo.update({ title: t.docTitle, description: t.stageAriaLabel });
    });
    // the intro split screen fades in as the splash fades out (no bare-map moment between them)
    effect(() => {
      if ((this.splash.fading() || !this.splash.visible()) && this.st.phase() === 'wait') this.st.phase.set('choose');
    });
    this.data.load().catch(e => {
      console.error(e);
      this.splash.setError(this.i18n.t().loadFail);
    });
    try {
      const saved = localStorage.getItem('eutrophication.theme');
      if (saved === 'dark' || saved === 'light') this.theme.setMode(saved);
    } catch {}
  }

  openSources() {
    this.popup.open({
      id: 'sources',
      title: computed(() => this.i18n.t().popTitle),
      component: SourcesComponent,
      size: 'lg',
      actions: [{ label: computed(() => this.i18n.t().close), variant: 'default' }]
    });
  }

  openSettings() {
    const t = this.i18n.t();
    this.popup.open({
      id: 'settings',
      title: computed(() => this.i18n.t().settingsTitle),
      component: SettingsPopupComponent,
      componentInputs: {
        themeLabel: t.themeLabel,
        lightLabel: t.themeLight,
        darkLabel: t.themeDark,
        langLabel: t.changeLanguage,
        languages: this.i18n.langs.map(id => ({ id, label: this.i18n.dicts[id].langName })),
        activeLang: this.i18n.lang(),
        onThemeChange: (mode: 'light' | 'dark') => {
          try {
            localStorage.setItem('eutrophication.theme', mode);
          } catch {}
        },
        onLangChange: (lang: string) => this.i18n.setLang(lang as Lang)
      },
      size: 'sm',
      actions: [
        { label: computed(() => this.i18n.t().restart), variant: 'default', onClick: () => this.st.restartIntro() },
        { label: computed(() => this.i18n.t().close), variant: 'default' }
      ]
    });
  }

  readonly viewOptions = computed<DropdownOption<string>[]>(() =>
    Object.entries(this.i18n.t().views).map(([value, [label, description]]) => ({ value, label, description, icon: this.viewIcons[value as View] }))
  );

  readonly currentViewIcon = computed(() => this.viewIcons[this.st.view()]);

  readonly isPopupOpen = computed(() => this.popup.config() !== null);
}
