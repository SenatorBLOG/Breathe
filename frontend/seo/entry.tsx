// Server entry for seo/renderPages.mjs. Not part of the browser bundle.
import type { ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import i18n from '../src/i18n';
import { splitLang } from './localePaths.mjs';

type Page = { default: ComponentType };
const files = {
  ...import.meta.glob<Page>('../src/pages/{techniques,meditation,science,sleep}/*.tsx'),
  ...import.meta.glob<Page>('../src/pages/{HomePage,LearnPage,MeditationPage,FaqPage,TermsPage,PrivacyPolicyPage}.tsx'),
};
const localized = {
  ru: () => import('../src/pages/localized/RuGuidePage'),
  es: () => import('../src/pages/localized/EsGuidePage'),
};

function render(Component: ComponentType, route: string) {
  return renderToStaticMarkup(
    <HelmetProvider context={{}}>
      <StaticRouter location={route}>
        <Routes><Route path="*" element={<Component />} /></Routes>
      </StaticRouter>
    </HelmetProvider>,
  );
}

// Which component belongs to which address: the page says so itself (canonical).
let byRoute: Map<string, ComponentType> | null = null;
async function pages() {
  if (byRoute) return byRoute;
  byRoute = new Map();
  for (const load of Object.values(files)) {
    const Component = (await load()).default;
    const context: { helmet?: { link: { toString(): string } } } = {};
    renderToStaticMarkup(
      <HelmetProvider context={context as object}>
        <StaticRouter location="/"><Component /></StaticRouter>
      </HelmetProvider>,
    );
    const m = /rel="canonical" href="https:\/\/breatheonline\.app([^"]*)"/.exec(context.helmet?.link.toString() ?? '');
    if (m) byRoute.set(m[1], Component);
  }
  return byRoute;
}

export async function renderRoute(route: string): Promise<string | null> {
  const { lang, base } = splitLang(route);
  await i18n.changeLanguage('en');
  const known = await pages();
  await i18n.changeLanguage(lang);
  const Component = lang !== 'en' && base !== '/'
    ? (await localized[lang]()).default
    : known.get(base);
  return Component ? render(Component, route) : null;
}
