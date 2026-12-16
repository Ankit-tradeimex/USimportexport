import { cacheLife, cacheTag } from 'next/cache';
import { pool } from './db';
import { mediaUrl } from './media';
import { toHtml } from './richtext';

/*
  The order and Show/Hide switches of a page, as saved in CMS -> Pages -> Order.
  Returns a list like [{ key: 'hero', visible: true }, ...], or null when the CMS has nothing saved yet.
  Order and visibility are the same for every language, so there is no locale here.
*/
export async function getPageLayout(pageKey) {
  'use cache';
  cacheTag(`page:${pageKey}:en`, `page:${pageKey}:es`, `page:${pageKey}:pt`); // the CMS refreshes these tags on save
  cacheLife('max');

  const [rows] = await pool.query('SELECT layout FROM pages WHERE `key` = ? LIMIT 1', [pageKey]);
  let layout = rows[0]?.layout ?? null;
  if (typeof layout === 'string') {
    try {
      layout = JSON.parse(layout);
    } catch {
      layout = null;
    }
  }
  if (!Array.isArray(layout)) return null;

  return layout
    .filter((item) => item && typeof item.key === 'string')
    .map((item) => ({ key: item.key, visible: item.visible !== false }));
}

async function loadSection(pageKey, sectionKey, locale) {
  const [rows] = await pool.query(
    `SELECT s.content
       FROM sections s
       JOIN pages p ON p.id = s.pageId
      WHERE p.\`key\` = ? AND s.\`key\` = ? AND s.locale = ? AND s.status = 'published' AND s.deletedAt IS NULL
      LIMIT 1`,
    [pageKey, sectionKey, locale],
  );
  let content = rows[0]?.content ?? null;
  if (typeof content === 'string') {
    try {
      content = JSON.parse(content);
    } catch {
      content = null;
    }
  }
  return content && typeof content === 'object' ? content : null;
}

async function pictureUrl(id) {
  const n = Number(id);
  if (!n) return '';
  const [rows] = await pool.query(
    'SELECT url FROM media WHERE id = ? AND deletedAt IS NULL LIMIT 1',
    [n],
  );
  return mediaUrl(rows[0]?.url) ?? '';
}

async function mapPicture(node, parts) {
  if (!node || typeof node !== 'object') return;
  const [head, ...rest] = parts;
  if (head === '*') {
    if (!Array.isArray(node)) return;
    for (let i = 0; i < node.length; i++) {
      if (rest.length === 0) node[i] = await pictureUrl(node[i]);
      else await mapPicture(node[i], rest);
    }
    return;
  }
  if (rest.length === 0) {
    node[head] = await pictureUrl(node[head]);
    return;
  }
  await mapPicture(node[head], rest);
}

async function withImageUrls(content, imageFields) {
  if (!content || imageFields.length === 0) return content;
  const out = structuredClone(content);
  for (const path of imageFields) await mapPicture(out, path.split('.'));
  return out;
}

// applies `fn` to the value at a path like 'intro' or 'cards.*.text' (a * means every item of a list)
function mapPath(node, parts, fn) {
  if (!node || typeof node !== 'object') return;
  const [head, ...rest] = parts;
  if (head === '*') {
    if (!Array.isArray(node)) return;
    node.forEach((item, i) => {
      if (rest.length === 0) node[i] = fn(item);
      else mapPath(item, rest, fn);
    });
    return;
  }
  if (rest.length === 0) {
    if (head in node) node[head] = fn(node[head]);
    return;
  }
  mapPath(node[head], rest, fn);
}

// the fields written in the text editor become clean HTML
function withCleanHtml(content, richFields) {
  if (!content || richFields.length === 0) return content;
  const out = structuredClone(content);
  for (const path of richFields) mapPath(out, path.split('.'), toHtml);
  return out;
}

/*
  The published text of one section, e.g.
    getSectionContent('home', 'hero', 'en', { images: ['image'], rich: ['intro', 'aboutText'] })
  Returns an object, or null when the CMS has nothing published (the built-in text is then used).
  images: names of the picture fields, turned into full addresses.
  rich:   names of the text-editor fields, turned into clean HTML. A path like 'cards.*.text' means a field inside every list item.
  A language with no text of its own falls back to English.
*/
export async function getSectionContent(
  pageKey,
  sectionKey,
  locale = 'en',
  { images = [], rich = [] } = {},
) {
  'use cache';
  cacheTag(`page:${pageKey}:${locale}`, `page:${pageKey}:en`);
  cacheLife('max');

  const content =
    (await loadSection(pageKey, sectionKey, locale)) ??
    (locale !== 'en' ? await loadSection(pageKey, sectionKey, 'en') : null);
  return withCleanHtml(await withImageUrls(content, images), rich);
}
