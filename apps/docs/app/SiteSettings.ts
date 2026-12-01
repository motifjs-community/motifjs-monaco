import { reactive } from '@motifx/core';
import {
  getDensity,
  getDesignLanguage,
  getTheme,
  setDensity,
  setDesignLanguage,
  setTheme,
  type DesignLanguageName,
  type ThemeChoice,
} from '@motifx-community/design-system';
import { uiLocale } from '@motifx-community/ui';
import { useLanguage } from './texts';

function store(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Private mode: the switch still works until the page is closed.
  }
}

/** The language the reader chose on an earlier visit; English without one. Applied before the app runs (main.tsx). */
export function startLanguage(): string {
  try {
    return localStorage.getItem('mx-monaco-docs-language') ?? 'en';
  } catch {
    return 'en';
  }
}

/** The reader's choices for the whole site: design language, theme, density and language, kept between visits. */
export class SiteSettings {
  private readonly state = reactive({
    designLanguage: getDesignLanguage(),
    theme: getTheme(),
    compact: getDensity() === 'compact',
    language: startLanguage(),
  });

  get designLanguage(): DesignLanguageName | 'default' {
    return this.state.designLanguage;
  }
  set designLanguage(id: DesignLanguageName | 'default') {
    this.state.designLanguage = id;
    setDesignLanguage(id);
    store('mx-monaco-docs-design-language', id === 'default' ? null : id);
  }

  get theme(): ThemeChoice {
    return this.state.theme;
  }
  set theme(id: ThemeChoice) {
    this.state.theme = id;
    setTheme(id);
    store('mx-monaco-docs-theme', id === 'system' ? null : id);
  }

  get compact(): boolean {
    return this.state.compact;
  }
  set compact(on: boolean) {
    this.state.compact = on;
    setDensity(on ? 'compact' : 'default');
    store('mx-monaco-docs-density', on ? 'compact' : null);
  }

  /** The language of the site's content and of the kit's controls (`uiLocale`); both are loaded the first time. */
  get language(): string {
    return this.state.language;
  }
  set language(code: string) {
    this.state.language = code;
    document.documentElement.lang = code;
    void uiLocale.use(code);
    void useLanguage(code);
    store('mx-monaco-docs-language', code === 'en' ? null : code);
  }
}
