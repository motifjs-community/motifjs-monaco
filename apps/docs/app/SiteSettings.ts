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

function store(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Private mode: the switch still works until the page is closed.
  }
}

/** The reader's choices for the whole site: design language, theme and density, kept between visits. */
export class SiteSettings {
  private readonly state = reactive({
    designLanguage: getDesignLanguage(),
    theme: getTheme(),
    compact: getDensity() === 'compact',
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
}
