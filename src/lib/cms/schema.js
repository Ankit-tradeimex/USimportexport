import { cacheLife, cacheTag } from 'next/cache';
import { pool } from './db';

/*
  The schema markup (JSON-LD) saved in CMS -> Schema.
  Returns [{ json, paths }]: the code, and the pages it shows on (already worked out from
  "all pages / only these / all except these", and only for the pages managed in the CMS).
  The code was checked when it was saved, and is checked again here. An empty list means none.
*/
export async function getSchemas() {
  'use cache';
  cacheTag('schema'); // the CMS refreshes this tag on save
  cacheLife('max');

  const [[pageRows], [rows]] = await Promise.all([
    pool.query("SELECT path FROM pages WHERE `key` <> 'shared'"),
    pool.query(
      'SELECT code, scope, paths FROM schema_markups WHERE active = 1 AND deletedAt IS NULL ORDER BY `order` ASC, id ASC',
    ),
  ]);
  const cmsPaths = pageRows.map((p) => p.path);

  return rows.flatMap((r) => {
    let json;
    try {
      // compact, and "<" is escaped so the code can never close the script tag
      json = JSON.stringify(JSON.parse(r.code)).replace(/</g, '\\u003c');
    } catch {
      return [];
    }

    let chosen = r.paths;
    if (typeof chosen === 'string') {
      try {
        chosen = JSON.parse(chosen);
      } catch {
        chosen = [];
      }
    }
    chosen = Array.isArray(chosen) ? chosen.filter((p) => cmsPaths.includes(p)) : [];

    const paths =
      r.scope === 'only'
        ? chosen
        : r.scope === 'except'
          ? cmsPaths.filter((p) => !chosen.includes(p))
          : cmsPaths;
    return paths.length ? [{ json, paths }] : [];
  });
}
