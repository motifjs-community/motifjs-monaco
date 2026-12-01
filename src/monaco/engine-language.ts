/** The languages the engine has its own texts in (menus, commands, the find box), each loaded when it is asked for. */
const LANGUAGES: Record<string, () => Promise<unknown>> = {
  cs: () => import('monaco-editor/nls/lang/cs'),
  de: () => import('monaco-editor/nls/lang/de'),
  es: () => import('monaco-editor/nls/lang/es'),
  fr: () => import('monaco-editor/nls/lang/fr'),
  it: () => import('monaco-editor/nls/lang/it'),
  ja: () => import('monaco-editor/nls/lang/ja'),
  ko: () => import('monaco-editor/nls/lang/ko'),
  pl: () => import('monaco-editor/nls/lang/pl'),
  'pt-br': () => import('monaco-editor/nls/lang/pt-br'),
  ru: () => import('monaco-editor/nls/lang/ru'),
  tr: () => import('monaco-editor/nls/lang/tr'),
  'zh-cn': () => import('monaco-editor/nls/lang/zh-cn'),
  'zh-tw': () => import('monaco-editor/nls/lang/zh-tw'),
};

/**
 * The engine's language for a locale (`'tr-TR'` gives `'tr'`, `'pt'` gives `'pt-br'`, `'zh-Hant'` gives `'zh-tw'`).
 * `null` where the engine has none, and for English, which it is written in.
 */
export function engineLanguage(locale: string): string | null {
  const tag = locale.trim().toLowerCase().replace(/_/g, '-');
  if (tag in LANGUAGES) return tag;
  const [language, ...rest] = tag.split('-');
  if (language === 'zh') return rest.some((part) => part === 'tw' || part === 'hk' || part === 'mo' || part === 'hant') ? 'zh-tw' : 'zh-cn';
  if (language === 'pt') return 'pt-br';
  return language in LANGUAGES ? language : null;
}

/**
 * Loads the engine's texts for a locale, before the engine itself: it reads them as it loads. Resolves with the
 * language loaded, or `null` when the engine stays in English.
 */
export async function loadEngineLanguage(locale: string): Promise<string | null> {
  const language = engineLanguage(locale);
  if (!language) return null;
  await LANGUAGES[language]();
  return language;
}
