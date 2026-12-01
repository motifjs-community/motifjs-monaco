import { Component, RouterView, useNavigation } from '@motifx/core';
import { defaultDesignLanguage, designLanguages, type DesignLanguageName, type ThemeChoice } from '@motifx-community/design-system';
import { Button } from '@motifx-community/ui';
import { version as VERSION } from '../../../package.json';
import { PAGES } from '../app/pages';
import { SiteSettings } from '../app/SiteSettings';
import { tx } from '../app/texts';

const THEMES: { id: ThemeChoice; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'high-contrast', label: 'High contrast' },
];

/** The languages the site is written in; each one names itself. */
const LANGUAGES: { id: string; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'tr', label: 'Türkçe' },
];

/** Every design language the design system ships, the default one first: a new one shows up here by itself. */
const DESIGN_LANGUAGES: { id: DesignLanguageName | 'default'; label: string }[] = [defaultDesignLanguage, ...designLanguages.filter((id) => id !== defaultDesignLanguage)].map((id) => ({
  id: id === defaultDesignLanguage ? 'default' : id,
  label: id.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' '),
}));

/** The frame of the site: the top bar and the page the router shows. */
export class DocsLayout extends Component<HTMLDivElement> {
  private readonly nav = useNavigation();

  override onConfigured(): void {
    this.class.add('docs-shell');
    this.bindings.watch(() => {
      const page = this.page;
      document.title = page && page.id !== 'home' ? `${tx(page.title)} · MotifJS Monaco` : 'MotifJS Monaco';
    });
  }

  private get settings(): SiteSettings {
    return this.getService(SiteSettings)!;
  }

  private get page() {
    return PAGES.find((p) => p.id === this.nav.meta.page);
  }

  override view() {
    const settings = this.settings;
    return (
      <>
        <a class="docs-skip" href="#content">
          {() => tx('Skip to content')}
        </a>
        <header class="docs-topbar">
          <a class="docs-brand" rel="router" href="/">
            <img src="/favicon.svg" alt="" />
            <span>
              MotifJS <strong>Monaco</strong>
            </span>
          </a>
          <nav class="docs-topnav" aria-label={() => tx('Site')}>
            {PAGES.map((p) => (
              <a key={p.id} rel="router" href={p.path} aria-current={() => (this.nav.meta.page === p.id ? 'page' : false)}>
                {() => tx(p.label)}
              </a>
            ))}
          </nav>
          <div class="docs-topbar__tools">
            <Button
              text={() => tx('Design language')}
              size="sm"
              variant="ghost"
              menu={DESIGN_LANGUAGES.map((t) => ({ text: t.label, checked: () => settings.designLanguage === t.id, click: () => (settings.designLanguage = t.id) }))}
            />
            <Button
              text={() => tx('Theme')}
              size="sm"
              variant="ghost"
              menu={THEMES.map((t) => ({ text: () => tx(t.label), checked: () => settings.theme === t.id, click: () => (settings.theme = t.id) }))}
            />
            <Button
              text={() => tx('Language')}
              size="sm"
              variant="ghost"
              menu={LANGUAGES.map((l) => ({ text: l.label, checked: () => settings.language === l.id, click: () => (settings.language = l.id) }))}
            />
            <Button text={() => tx('Compact')} size="sm" variant="ghost" toggle x-model={() => settings.compact} />
            <a class="docs-topbar__link" href="https://github.com/motifjs-community/motifjs-monaco">
              {() => tx('Source')}
            </a>
          </div>
        </header>
        <main id="content" class="docs-main" tabindex="-1">
          <header class="docs-pagehead">
            <h1>{() => tx(this.page?.title ?? 'Page not found')}</h1>
            <span class="docs-pagehead__version">{`@motifx-community/monaco ${VERSION}`}</span>
          </header>
          <article class="docs-article">
            <RouterView />
          </article>
        </main>
      </>
    );
  }
}
