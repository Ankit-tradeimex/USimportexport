import { cache } from 'react';
import { LEGAL_PAGES } from '../data/legalPages';
import { getSectionContent } from './cms/pages';

export const SITE_URL = 'https://usimportdata.com';

// order of the switcher and of the "next" link
export const LEGAL_LIST = [
  { slug: 'terms-of-use', label: 'Terms of Use', href: '/terms-of-use' },
  { slug: 'privacy-policy', label: 'Privacy Policy', href: '/privacy-policy' },
  { slug: 'disclaimer', label: 'Disclaimer', href: '/disclaimer' },
];

const pick = (value, fallback) =>
  typeof value === 'string' && value.trim() !== '' ? value : fallback;

// The text saved in CMS -> Pages (Terms of Use, Privacy Policy, Disclaimer).
// Anything the CMS does not have falls back to the built-in text in data/legalPages.js.
// cache() makes generateMetadata and the page share one read
export const getLegalPage = cache(async (slug) => {
  const base = LEGAL_PAGES[slug] || null;
  if (!LEGAL_LIST.some((p) => p.slug === slug)) return base;

  let cms = null;
  try {
    cms = await getSectionContent(slug, 'content', 'en', { rich: ['content'] });
  } catch (error) {
    console.error('CMS legal page read failed:', error.message); // the built-in text is shown
  }
  if (!base && !cms) return null;

  return {
    ...base,
    title: pick(cms?.title, base?.title),
    description: pick(cms?.description, base?.description),
    updatedAt: pick(cms?.updatedAt, base?.updatedAt),
    content: pick(cms?.content, base?.content),
  };
});

export async function legalMetadata(slug) {
  const page = await getLegalPage(slug);
  if (!page) return {};
  return {
    title: `${page.metaTitle || page.title} | USImportdata`,
    description: page.description,
    alternates: { canonical: `${SITE_URL}/${slug}` },
  };
}
