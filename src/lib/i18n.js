/*
  Languages of the public site, in one place.
  English has no prefix in the address (/about). Spanish and Portuguese do (/es/about, /pt/about).
  Only the pages managed in the CMS are translated. Data, company, directory and blog pages stay English.
*/
export const LOCALES = ['en', 'es', 'pt'];
export const DEFAULT_LOCALE = 'en';
export const LOCALE_LABELS = { en: 'English', es: 'Español', pt: 'Português' };

export const isLocale = (value) => LOCALES.includes(value);

// The addresses that exist in every language. Add a path here when a new page gets translated.
// A path also covers its sub-pages: '/as-featured' covers '/as-featured/some-article'.
export const LOCALIZED_PATHS = [
  '/',
  '/about',
  '/clients',
  '/contact-us',
  '/as-featured',
  '/faqs',
  '/ai-search',
  '/search-live-data',
  '/us-import-data',
  '/us-export-data',
  '/terms-of-use',
  '/privacy-policy',
  '/disclaimer',
  '/thankyou',
];

export function isLocalizedPath(path) {
  if (path === '/') return true;
  return LOCALIZED_PATHS.some((p) => p !== '/' && (path === p || path.startsWith(`${p}/`)));
}

// '/es/about' -> { locale: 'es', path: '/about' }.  '/about' and '/en/about' -> { locale: 'en', path: '/about' }
export function splitLocale(pathname) {
  const match = pathname.match(/^\/(en|es|pt)(?=\/|$)/);
  if (!match) return { locale: DEFAULT_LOCALE, path: pathname || '/' };
  return { locale: match[1], path: pathname.slice(match[0].length) || '/' };
}

// '/about' + 'es' -> '/es/about'. Other addresses (data pages, other sites, #links, mailto:) are left as they are.
export function withLocale(href, locale) {
  if (!href || locale === DEFAULT_LOCALE || !isLocale(locale)) return href;
  if (!href.startsWith('/') || href.startsWith('//')) return href;

  const [pathPart, ...rest] = href.split(/(?=[?#])/);
  const tail = rest.join('');
  if (!isLocalizedPath(pathPart)) return href;
  return `/${locale}${pathPart === '/' ? '' : pathPart}${tail}`;
}
