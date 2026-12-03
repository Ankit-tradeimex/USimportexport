import { cacheLife, cacheTag } from 'next/cache';
import { pool } from './db';
import { mediaUrl } from './media';

// MySQL JSON columns normally arrive as objects; this also copes with text
function json(value, fallback) {
  if (value == null) return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return value;
}

// accepts [{ platform, url }] and also { facebook: "https://..." }
function readSocial(value) {
  const raw = json(value, []);
  const list = Array.isArray(raw) ? raw : Object.entries(raw ?? {}).map(([platform, url]) => ({ platform, url }));
  return list
    .map((i) => ({
      platform: String(i?.platform ?? i?.key ?? i?.type ?? i?.network ?? '').toLowerCase(),
      url: String(i?.url ?? i?.href ?? ''),
    }))
    .filter((i) => i.platform && /^https?:\/\//i.test(i.url));
}

async function loadTexts(locale) {
  const [rows] = await pool.query(
    "SELECT siteName, defaultMetaTitle, defaultMetaDescription, footerText, copyrightText FROM setting_texts WHERE locale = ? AND status = 'published' LIMIT 1",
    [locale],
  );
  return rows[0] ?? null;
}

// everything from Site Settings that the public pages need
export async function getSettings(locale = 'en') {
  'use cache';
  cacheTag(`settings:${locale}`, 'settings:en'); // "settings:en" too, because a missing language falls back to English
  cacheLife('max');

  const [rows] = await pool.query(
    `SELECT s.dashboardLoginUrl, s.dashboardSignupUrl, s.blogUrl, s.contactEmail, s.address,
            s.emails, s.phones, s.social, s.analyticsId,
            l.url AS logoLightUrl, d.url AS logoDarkUrl, o.url AS ogImageUrl
       FROM settings s
       LEFT JOIN media l ON l.id = s.logoLightId AND l.deletedAt IS NULL
       LEFT JOIN media d ON d.id = s.logoDarkId AND d.deletedAt IS NULL
       LEFT JOIN media o ON o.id = s.defaultOgImageId AND o.deletedAt IS NULL
      WHERE s.id = 1`,
  );
  const s = rows[0];
  if (!s) return {};

  const texts = (await loadTexts(locale)) ?? (locale !== 'en' ? await loadTexts('en') : null) ?? {};

  return {
    logoLight: mediaUrl(s.logoLightUrl),
    logoDark: mediaUrl(s.logoDarkUrl),
    ogImage: mediaUrl(s.ogImageUrl),
    loginUrl: s.dashboardLoginUrl || null,
    signupUrl: s.dashboardSignupUrl || null,
    blogUrl: s.blogUrl || null,
    contactEmail: s.contactEmail || null,
    address: s.address || null,
    emails: json(s.emails, []),
    phones: json(s.phones, []),
    social: readSocial(s.social),
    analyticsId: s.analyticsId || null,
    siteName: texts.siteName || null,
    defaultMetaTitle: texts.defaultMetaTitle || null,
    defaultMetaDescription: texts.defaultMetaDescription || null,
    footerText: texts.footerText || null,
    copyrightText: texts.copyrightText || null,
  };
}
