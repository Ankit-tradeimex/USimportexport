/*
  The ONE place the "As Featured" pages read from: CMS -> As Featured.
  Until the CMS has at least one published entry, the built-in list in data/featuredData.js is shown instead,
  so the pages are never empty. Every function returns the same shape:
    { slug, name, logo, title, summary, description, url, image, metaTitle, showOnHome }
*/
import { cacheLife, cacheTag } from 'next/cache';
import { FEATURED } from '../data/featuredData';
import { pool } from './cms/db';
import { mediaUrl } from './cms/media';

export const SITE_URL = 'https://usimportdata.com';

// The published entries of the CMS, in the CMS order. The text comes in the visitor's language,
// and the English text is used where that language has none.
async function loadFromCms(locale) {
  'use cache';
  cacheTag('featured'); // the CMS refreshes this tag when an entry is saved
  cacheLife('max');

  const [rows] = await pool.query(
    `SELECT f.slug, f.name, f.url, f.showOnHome,
            lm.url AS logoUrl, im.url AS imageUrl,
            COALESCE(NULLIF(t.title, ''), NULLIF(e.title, '')) AS title,
            COALESCE(NULLIF(t.summary, ''), NULLIF(e.summary, '')) AS summary,
            COALESCE(NULLIF(t.description, ''), NULLIF(e.description, '')) AS description,
            COALESCE(NULLIF(t.metaTitle, ''), NULLIF(e.metaTitle, '')) AS metaTitle
       FROM featured f
       LEFT JOIN media lm ON lm.id = f.logoId AND lm.deletedAt IS NULL
       LEFT JOIN media im ON im.id = f.imageId AND im.deletedAt IS NULL
       LEFT JOIN featured_texts t ON t.featuredId = f.id AND t.locale = ?
       LEFT JOIN featured_texts e ON e.featuredId = f.id AND e.locale = 'en'
      WHERE f.status = 'published' AND f.deletedAt IS NULL
      ORDER BY f.sortOrder ASC, f.id ASC`,
    [locale],
  );

  return rows.map((r) => ({
    slug: String(r.slug),
    name: String(r.name ?? ''),
    logo: mediaUrl(r.logoUrl),
    title: r.title ? String(r.title) : String(r.name ?? ''),
    summary: r.summary ? String(r.summary) : '',
    description: r.description ? String(r.description) : '',
    url: r.url ? String(r.url) : '',
    image: mediaUrl(r.imageUrl),
    metaTitle: r.metaTitle ? String(r.metaTitle) : '',
    showOnHome: Boolean(r.showOnHome),
  }));
}

// the CMS entries, or [] when there are none or the CMS cannot be read
async function fromCms(locale) {
  try {
    return await loadFromCms(locale);
  } catch (error) {
    console.error('CMS featured read failed:', error.message);
    return [];
  }
}

// all publications (the list page, "more coverage")
export async function getFeaturedList(locale = 'en') {
  const own = await fromCms(locale);
  return own.length > 0 ? own : FEATURED;
}

// one publication by its slug, or null
export async function getFeatured(slug, locale = 'en') {
  const all = await getFeaturedList(locale);
  return all.find((f) => f.slug === slug) || null;
}

// the publications for the home page: only those with "Show on the home page" on.
// [] when the CMS has none (the home section then shows its built-in list).
export async function getHomeFeatured(locale = 'en') {
  const own = await fromCms(locale);
  return own.filter((f) => f.showOnHome);
}

// 'https://qz.com/abc' -> 'qz.com'  ('' when there is no valid link)
export function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
