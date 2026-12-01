import { Application } from '@motifx/core';
import '@motifx-community/ui/styles.css';
import '@motifx-community/monaco/styles.css';
import './shared/docs.css';
import { uiLocale } from '@motifx-community/ui';
import { provideMonacoWorkers } from '@motifx-community/monaco/workers';
import { routes } from './app/routes';
import { SiteSettings, startLanguage } from './app/SiteSettings';
import { useLanguage } from './app/texts';

provideMonacoWorkers();

// A static host may answer /monaco-editor as /monaco-editor/: the address is the route's own before the router reads it.
if (location.pathname.length > 1 && location.pathname.endsWith('/')) {
  history.replaceState(history.state, '', location.pathname.slice(0, -1) + location.search + location.hash);
}

const builder = Application.CreateBuilder();
builder.services.addSingleton(SiteSettings, SiteSettings);

const app = builder.build();
/* @DEV-ONLY */ app.useDevelopment(true);
app.useRouter({
  routes,
  mode: 'history',
  scrollMemory: true,
  fallbacks: { notFound: () => import('./pages/not-found/NotFoundPage') },
});

// The reader's language is in place before the app shows: the first page and the kit's strings come up in it with
// no flash, and the engine, which reads its own texts as it loads, loads them in that language too.
const language = startLanguage();
document.documentElement.lang = language;
Promise.all([uiLocale.use(language), useLanguage(language)])
  .catch(() => {})
  .then(() => app.run('#app'));
