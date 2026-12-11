import { cacheLife, cacheTag } from 'next/cache';
import { pool } from './db';

/*
  The testimonials of the home page, as saved in CMS -> Happy Clients (clients with "Show as a testimonial" on).
  Only clients that are published, not deleted, and have a comment, in the order set in the CMS.
  Returns [{ name, role, text, rating }], or [] when the CMS has none (the section then shows its built-in cards).
    name   : the person's name, or the company name when there is no person
    role   : the person's role and the company, for example "Head of Sourcing, Acme Ltd"
    rating : 1 to 5, or null (no stars)
  The comment and role come in the visitor's language; when that language has none, the English one is used.
*/
export async function getTestimonials(locale = 'en') {
  'use cache';
  cacheTag('clients'); // the CMS refreshes this tag when a client is saved
  cacheLife('max');

  const [rows] = await pool.query(
    `SELECT c.name, c.personName, c.rating,
            COALESCE(NULLIF(t.quote, ''), NULLIF(e.quote, '')) AS quote,
            COALESCE(NULLIF(t.personRole, ''), NULLIF(e.personRole, '')) AS personRole
       FROM clients c
       LEFT JOIN client_texts t ON t.clientId = c.id AND t.locale = ?
       LEFT JOIN client_texts e ON e.clientId = c.id AND e.locale = 'en'
      WHERE c.status = 'published' AND c.deletedAt IS NULL AND c.showAsTestimonial = 1
      ORDER BY c.sortOrder ASC, c.id ASC`,
    [locale],
  );

  return rows
    .filter((r) => r.quote)
    .map((r) => {
      const company = String(r.name ?? '').trim();
      const person = String(r.personName ?? '').trim();
      const role = String(r.personRole ?? '').trim();
      const rating = Number(r.rating);
      return {
        name: person || company,
        role: person ? [role, company].filter(Boolean).join(', ') : role,
        text: String(r.quote),
        rating: rating >= 1 && rating <= 5 ? rating : null,
      };
    });
}
