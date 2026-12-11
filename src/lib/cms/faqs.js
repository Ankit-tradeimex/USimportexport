import { cacheLife, cacheTag } from 'next/cache';
import { pool } from './db';
import { toHtml } from './richtext';

/*
  The published questions of one FAQ group, as saved in CMS -> FAQs.
  Returns [{ q, a, html: true }] in the order set in the CMS, or [] when the CMS has none
  (the page then shows its built-in questions).
  `group` is the CMS tab: home, about, import_page, export_page, data_page or general.
  A language with no questions of its own falls back to English.
*/
async function load(group, locale) {
  const [rows] = await pool.query(
    `SELECT question, answer
       FROM faqs
      WHERE \`group\` = ? AND locale = ? AND status = 'published' AND deletedAt IS NULL
      ORDER BY \`order\` ASC, id ASC`,
    [group, locale],
  );
  return rows
    .map((r) => ({ q: String(r.question ?? '').trim(), a: toHtml(r.answer), html: true }))
    .filter((f) => f.q && f.a);
}

export async function getFaqs(group = 'home', locale = 'en') {
  'use cache';
  cacheTag(`faqs:${locale}`, 'faqs:en'); // the CMS refreshes these tags on save
  cacheLife('max');

  const own = await load(group, locale);
  if (own.length > 0 || locale === 'en') return own;
  return load(group, 'en');
}
