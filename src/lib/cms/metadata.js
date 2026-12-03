import { getSeo } from './seo';
import { getSettings } from './settings';

export const SITE_URL = (process.env.SITE_URL ?? 'https://usimportdata.com').replace(/\/$/, '');
const LOCALE = 'en'; // becomes dynamic when the /es and /pt routes exist

/*
  Builds the <head> tags of a page from the CMS.
  For every tag the first value found wins:
    1. the page's own SEO (CMS -> SEO)
    2. the site defaults (CMS -> Site Settings)
    3. the `fallback` you pass in (the text already in the code)

  Use it in a page file:
    export async function generateMetadata() {
      return cmsMetadata('/about', { title: '...', description: '...' });
    }
*/
export async function cmsMetadata(path, fallback = {}) {
  let seo = null;
  let settings = {};
  try {
    [seo, settings] = await Promise.all([getSeo(path, LOCALE), getSettings(LOCALE)]);
  } catch (error) {
    console.error('CMS SEO read failed:', error.message); // the page still opens with the fallback
  }

  const title = seo?.title || settings.defaultMetaTitle || fallback.title;
  const description = seo?.description || settings.defaultMetaDescription || fallback.description;
  const image = seo?.ogImage || settings.ogImage || null;
  const canonical = seo?.canonical || `${SITE_URL}${path === '/' ? '' : path}`;
  const shareTitle = seo?.ogTitle || title;
  const shareDescription = seo?.ogDescription || description;

  const metadata = {
    title,
    description,
    alternates: { canonical },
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
