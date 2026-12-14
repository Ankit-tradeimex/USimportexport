import { cacheLife, cacheTag } from 'next/cache';
import { pool } from './db';
import { mediaUrl } from './media';

/*
  The clients shown on the home page "Happy Clients" wall, as saved in CMS -> Happy Clients.
  Only clients that are published, not deleted, and have "Show on home" switched on, in the order set in the CMS.
  Returns [{ name, logo, quote, personName, personRole }], or [] when the CMS has none
  (the home page then shows its built-in list).
  The quote and role come in the visitor's language; when that language has none, the English one is used.
*/
async function readClients(locale, onlyHome) {
  const [rows] = await pool.query(
    `SELECT c.name, c.personName, m.url AS logoUrl,
            COALESCE(NULLIF(t.quote, ''), NULLIF(e.quote, '')) AS quote,
            COALESCE(NULLIF(t.personRole, ''), NULLIF(e.personRole, '')) AS personRole
       FROM clients c
       LEFT JOIN media m ON m.id = c.logoId AND m.deletedAt IS NULL
       LEFT JOIN client_texts t ON t.clientId = c.id AND t.locale = ?
       LEFT JOIN client_texts e ON e.clientId = c.id AND e.locale = 'en'
      WHERE c.status = 'published' AND c.deletedAt IS NULL ${onlyHome ? 'AND c.showOnHome = 1' : ''}
      ORDER BY c.sortOrder ASC, c.id ASC`,
    [locale],
  );

  return rows.map((r) => ({
    name: String(r.name ?? ''),
    logo: mediaUrl(r.logoUrl),
    quote: r.quote ? String(r.quote) : '',
    personName: r.personName ? String(r.personName) : '',
    personRole: r.personRole ? String(r.personRole) : '',
  }));
}

export async function getHomeClients(locale = 'en') {
  'use cache';
  cacheTag('clients'); // the CMS refreshes this tag when a client is saved
  cacheLife('max');
  return readClients(locale, true);
}

/*
  Every published client of CMS -> Happy Clients, whether or not "Show on home" is on (the Clients page).
  Same list, same order and the same logos: nothing is uploaded twice.
*/
export async function getAllClients(locale = 'en') {
  'use cache';
  cacheTag('clients');
  cacheLife('max');
  return readClients(locale, false);
}
