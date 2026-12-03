import { cacheLife, cacheTag } from 'next/cache';
import { pool } from './db';
import { mediaUrl } from './media';

async function load(path, locale) {
  const [rows] = await pool.query(
    `SELECT s.title, s.description, s.keywords, s.canonical, s.noindex, s.ogTitle, s.ogDescription,
            m.url AS ogImageUrl
       FROM seo s
       LEFT JOIN media m ON m.id = s.ogImageId AND m.deletedAt IS NULL
      WHERE s.path = ? AND s.locale = ? AND s.status = 'published'
      LIMIT 1`,
    [path, locale],
  );
  return rows[0] ?? null;
}

// the published SEO of one page, or null when the CMS has none for it
export async function getSeo(path, locale = 'en') {
  'use cache';
  cacheTag(`seo:${locale}`, 'seo:en'); // "seo:en" too, because a missing language falls back to English
  cacheLife('max');

  const row = (await load(path, locale)) ?? (locale !== 'en' ? await load(path, 'en') : null);
  if (!row) return null;

  return {
    title: row.title || null,
    description: row.description || null,
    keywords: row.keywords || null,
    canonical: row.canonical || null,
    noindex: Boolean(row.noindex),
    ogTitle: row.ogTitle || null,
    ogDescription: row.ogDescription || null,
    ogImage: mediaUrl(row.ogImageUrl),
  };
}
