import { cacheLife, cacheTag } from 'next/cache';
import { pool } from './db';

async function load(locale) {
  const [rows] = await pool.query(
    'SELECT id, location, label, url, parentId, `order` AS sort, newTab, visible FROM nav_items WHERE locale = ? ORDER BY location, `order`',
    [locale],
  );
  return rows;
}

// { header: [{ label, url, newTab, children: [...] }], footer_company: [...], ... }
export async function getNavigation(locale = 'en') {
  'use cache';
  cacheTag(`nav:${locale}`, 'nav:en'); // "nav:en" too, because a missing language falls back to English
  cacheLife('max'); // stays cached until the CMS refreshes the tag

  let rows = await load(locale);
  if (rows.length === 0 && locale !== 'en') rows = await load('en');

  const visible = rows.filter((r) => r.visible);
  const out = {};
  for (const top of visible.filter((r) => r.parentId === null)) {
    (out[top.location] ??= []).push({
      label: top.label,
      url: top.url,
      newTab: Boolean(top.newTab),
      children: visible
        .filter((c) => c.parentId === top.id)
        .map((c) => ({ label: c.label, url: c.url, newTab: Boolean(c.newTab) })),
    });
  }
  return out;
}
