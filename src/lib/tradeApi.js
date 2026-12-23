/*
  Real trade data for the data pages (server side only).
  Calls POST {TRADE_API_URL}/api/search/data and returns the SAME shape as getTradeData() in
  src/data/tradeDataSample.js, so the page components do not change:
    { rows, total, facets: { hs: [], countries: [], ports: [] }, chart: [] }
*/
import { cache } from 'react';
import { slugify } from '@/lib/dataSlug';

const TEASER_ROWS = 10;

// 'south-korea' -> 'SOUTH KOREA'
const unslug = (s) =>
  String(s || '')
    .replace(/-/g, ' ')
    .trim()
    .toUpperCase();

// names for the page title and filter chips (the real API gives no slug -> name list yet)
export const filterNames = (country, port) => ({
  countryName: unslug(country),
  portName: unslug(port),
});

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

// API tree: 40 > 4002 > 400220 > 4002200000  ->  page list: chapter (2 digits) with its 6-digit codes
function hsFacet(tree) {
  if (!Array.isArray(tree)) return [];

  const collect = (node, out) => {
    const code = String(node?.code ?? '').trim();
    if (code.length === 6) out.set(code, Math.max(out.get(code) || 0, num(node.count)));
    (node?.children || []).forEach((c) => collect(c, out));
    return out;
  };

  return tree
    .map((top) => {
      const found = collect(top, new Map());
      let children = [...found].map(([code, count]) => ({ code, count }));

      // no 6-digit code under this chapter: use its deepest codes instead
      if (!children.length) {
        const leaves = new Map();
        const walk = (n) => {
          const kids = n?.children || [];
          if (!kids.length && String(n?.code ?? '').length > 2)
            leaves.set(String(n.code), num(n.count));
          kids.forEach(walk);
        };
        walk(top);
        children = [...leaves].map(([code, count]) => ({ code, count }));
      }

      return {
        code: String(top?.code ?? '').trim(),
        count: num(top?.count),
        children: children.sort((a, b) => b.count - a.count),
      };
    })
    .filter((n) => n.code)
    .sort((a, b) => b.count - a.count);
}

// API list [{ value: 'CHINA TAIWAN', count: 2 }] -> page list [{ name, slug, count }]
function nameFacet(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((x) => {
      const name = String(x?.value ?? '').trim();
      return { name, slug: slugify(name), count: num(x?.count) };
    })
    .filter((x) => x.name && x.slug)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

// the API gives "1970-01-01 05:30:00" style text; keep only the date part
const dateOnly = (v) => String(v || '').slice(0, 10);

function toRow(r, role) {
  // import: where it came from. export: where it goes.
  const country = String(
    (role === 'import' ? r.ORIGIN_COUNTRY : r.DESTINATION_COUNTRY) || '',
  ).trim();
  const port = String(r.UNLOADING_PORT || '').trim();

  return {
    id: `${role}-${r.ID}`,
    date: dateOnly(r.DATE),
    hs: String(r.HS_CODE || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean)
      .join(', '),
    description: String(r.PRODUCT_DESCRIPTION || ''),
    country,
    countrySlug: slugify(country),
    port,
    portSlug: slugify(port),
    qty: Number(r.QUANTITY) || 0,
    unit: String(r.UNIT || ''),
    weight: Number(r.NET_WEIGHT) || 0,
  };
}

// cache() makes generateMetadata and the page share ONE API call per request
const EMPTY = { rows: [], total: 0, facets: { hs: [], countries: [], ports: [] }, chart: [] };

const loadTradeData = async (role, hs = '', product = '', country = '', port = '') => {
  const apiUrl = process.env.TRADE_API_URL;
  if (!apiUrl) throw new Error('TRADE_API_URL is not configured.');

  const res = await fetch(`${apiUrl.replace(/\/+$/, '')}/api/search/data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      tradeType: role,
      entityType: 'data',
      productDesc: String(product).replace(/-/g, ' '),
      hsCode: hs,
      filters: { country: unslug(country), port: unslug(port) },
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(5000), // do not wait 10 seconds when the API is down
  });

  if (!res.ok) throw new Error(`Trade API status ${res.status}`);

  const json = await res.json();
  // success:false = the backend had a problem (not "0 results"): handled like an outage
  if (!json.success) throw new Error(json.message || 'Trade API returned success: false');

  const data = json.data ?? {};
  const all = Array.isArray(data.results) ? data.results : [];
  const rows = all.slice(0, TEASER_ROWS).map((r) => toRow(r, role));

  const countries = nameFacet(data.countries);
  const ports = nameFacet(data.port);
  const total = Number(data.totalRecords) || all.length;

  return {
    rows,
    total,
    facets: { hs: hsFacet(data.hsCodes), countries, ports },
    chart: [], // the chart has its own route: /api/search/chart
  };
};
export const getTradeDataApi = cache(async (...args) => {
  try {
    return await loadTradeData(...args);
  } catch (error) {
    console.error('Trade API unavailable:', error?.cause?.code || error?.message);
    return { ...EMPTY, unavailable: true };
  }
});

/* ------------------------------------------------------------------ */
/* Company list (the /company/us-... pages)                            */
/* ------------------------------------------------------------------ */
const COMPANY_ROWS = 9; // same number as COMPANY_PER_PAGE on the page
const EMPTY_COMPANIES = { rows: [], total: 0 };

// short one-line text from a long bill-of-lading description
function shortText(text, max = 110) {
  const t = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 40 ? cut.lastIndexOf(' ') : max).trim()}…`;
}

// one API row -> one company card. Works with today's rows (IMPORTER + PRODUCT_DESCRIPTION)
// and with a grouped list later (name / description / hs / topHs).
function toCompany(r, role, term) {
  const name = String(r?.name ?? r?.IMPORTER ?? r?.EXPORTER ?? r?.COMPANY_NAME ?? '').trim();
  const slug = slugify(name);
  if (!name || !slug || /^n\/?a$/i.test(name)) return null;

  return {
    id: `${role}-${slug}`,
    name,
    slug,
    hs: String(r?.hs ?? r?.topHs ?? term.hs ?? '').replace(/\D/g, ''),
    description: shortText(r?.description ?? r?.topProduct ?? r?.PRODUCT_DESCRIPTION),
    product: term.product,
  };
}

const loadCompanyData = async (role, hs = '', product = '') => {
  const apiUrl = process.env.TRADE_API_URL;
  if (!apiUrl) throw new Error('TRADE_API_URL is not configured.');

  const res = await fetch(`${apiUrl.replace(/\/+$/, '')}/api/search/company`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      tradeType: role,
      entityType: 'company',
      productDesc: String(product).replace(/-/g, ' '),
      hsCode: hs,
      companyName: '',
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) throw new Error(`Trade API status ${res.status}`);

  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'Trade API returned success: false');

  const data = json.data ?? {};
  const all = Array.isArray(data.results) ? data.results : [];

  // one card per company: no "N/A", no repeats
  const seen = new Set();
  const rows = [];
  for (const r of all) {
    const c = toCompany(r, role, { hs, product });
    if (!c || seen.has(c.slug)) continue;
    seen.add(c.slug);
    rows.push(c);
  }

  return {
    rows: rows.slice(0, COMPANY_ROWS),
    // totalCounts counts SHIPMENTS, so it is not used. Use totalCompanies once the backend sends it.
    total: Number(data.totalCounts) || rows.length,
  };
};

// cache() shares ONE API call between generateMetadata and the page
export const getCompanyDataApi = cache(async (...args) => {
  try {
    return await loadCompanyData(...args);
  } catch (error) {
    console.error('Company API unavailable:', error?.cause?.code || error?.message);
    return { ...EMPTY_COMPANIES, unavailable: true };
  }
});
