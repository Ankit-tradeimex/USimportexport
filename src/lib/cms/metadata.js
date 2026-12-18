import { getSeo } from './seo';
import { getSettings } from './settings';
import { DEFAULT_LOCALE, LOCALES, isLocalizedPath, withLocale } from '../i18n';

export const SITE_URL = (process.env.SITE_URL ?? 'https://usimportdata.com').replace(/\/$/, '');

// shown when the CMS has no default yet, or its database is down
const FALLBACK_TITLE = 'US Trade Data | Import & Export Intelligence';
const FALLBACK_DESCRIPTION =
  'Explore US import and export data, shipment records, buyers and suppliers.';

const urlOf = (path, locale) => {
  const localized = withLocale(path, locale);
  return `${SITE_URL}${localized === '/' ? '' : localized}`;
};

// the site-wide defaults of a language. A page that sets its own metadata replaces these.
export async function defaultMetadata(locale = DEFAULT_LOCALE) {
  let settings = {};
  try {
    settings = await getSettings(locale);
  } catch (error) {
    console.error('CMS read failed:', error.message);
  }
  return {
    metadataBase: new URL(SITE_URL),
    title: settings.defaultMetaTitle || FALLBACK_TITLE,
    description: settings.defaultMetaDescription || FALLBACK_DESCRIPTION,
  };
}

/*
  The metadata of one page, from the CMS SEO tab (the language of the page, English when it has none).
  `path` is the English address, for example '/about'. A page that exists in every language also gets
  the hreflang links, so Google knows which address is which language.
*/
export async function cmsMetadata(path, fallback = {}, locale = DEFAULT_LOCALE) {
  let seo = null;
  let settings = {};
  try {
    [seo, settings] = await Promise.all([getSeo(path, locale), getSettings(locale)]);
  } catch (error) {
    console.error('CMS SEO read failed:', error.message); // the page still opens with the fallback
  }

  const title = seo?.title || settings.defaultMetaTitle || fallback.title;
  const description = seo?.description || settings.defaultMetaDescription || fallback.description;
  const image = seo?.ogImage || settings.ogImage || null;
  const canonical = seo?.canonical || urlOf(path, locale);
  const shareTitle = seo?.ogTitle || title;
  const shareDescription = seo?.ogDescription || description;

  const alternates = { canonical };
  if (isLocalizedPath(path)) {
    alternates.languages = {
      ...Object.fromEntries(LOCALES.map((code) => [code, urlOf(path, code)])),
      'x-default': urlOf(path, DEFAULT_LOCALE),
    };
  }

  const metadata = {
    title,
    description,
    alternates,
    openGraph: {
      type: 'website',
      url: canonical,
      title: shareTitle,
      description: shareDescription,
      ...(settings.siteName ? { siteName: settings.siteName } : {}),
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: shareTitle,
      description: shareDescription,
      ...(image ? { images: [image] } : {}),
    },
  };

  if (seo?.keywords) metadata.keywords = seo.keywords;
  if (seo?.noindex) metadata.robots = { index: false, follow: false };
  return metadata;
}
