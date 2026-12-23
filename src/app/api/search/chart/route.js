import { NextResponse } from 'next/server';
import { isValidHs } from '@/lib/dataSlug';

const SLUG = /^[a-z0-9-]{0,100}$/;
const unslug = (s) =>
  String(s || '')
    .replace(/-/g, ' ')
    .trim()
    .toUpperCase();
const headers = { 'Cache-Control': 'no-store' };

function aggregate(rows) {
  const totals = new Map();
  for (const r of rows) {
    const code = String(r.HS_CODE ?? '').trim();
    const w = Number(String(r.NET_WEIGHT ?? '').replace(/,/g, ''));
    if (!code || !Number.isFinite(w) || w <= 0) continue;
    totals.set(code, (totals.get(code) || 0) + w);
  }
  return [...totals.entries()]
    .map(([code, weight]) => ({ code, weight }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 9);
}

// keep only { code, weight } and only usable numbers
function clean(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((d) => ({ code: String(d?.code ?? '').trim(), weight: Number(d?.weight) }))
    .filter((d) => d.code && Number.isFinite(d.weight) && d.weight > 0)
    .slice(0, 9);
}

async function post(url, body) {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
}

export async function GET(req) {
  const sp = new URL(req.url).searchParams;

  const role = sp.get('role') === 'export' ? 'export' : 'import';
  const product = (sp.get('product') ?? '').trim().toLowerCase();
  const hs = (sp.get('hs') ?? '').replace(/\D/g, '');
  const country = (sp.get('country') ?? '').trim().toLowerCase();
  const port = (sp.get('port') ?? '').trim().toLowerCase();

  if (!product && !hs) {
    return NextResponse.json(
      { error: 'Enter a product, an HS code, or both.' },
      { status: 400, headers },
    );
  }
  if (hs && !isValidHs(hs)) {
    return NextResponse.json(
      { error: 'HS code must have 2, 4, 6, 8 or 10 digits.' },
      { status: 400, headers },
    );
  }
  if (![product, country, port].every((v) => SLUG.test(v))) {
    return NextResponse.json({ error: 'Invalid search.' }, { status: 400, headers });
  }

  const apiUrl = (process.env.TRADE_API_URL || '').replace(/\/+$/, '');
  if (!apiUrl) {
    return NextResponse.json({ error: 'Trade API is not configured.' }, { status: 500, headers });
  }

  // only these fields are ever sent to the backend
  const body = {
    tradeType: role,
    entityType: 'data',
    productDesc: product.replace(/-/g, ' '),
    hsCode: hs,
    filters: { country: unslug(country), port: unslug(port) },
  };

  try {
    // 1) the real chart endpoint (full data)
    try {
      const res = await post(`${apiUrl}/api/search/chart`, body);
      if (res.ok) {
        const json = await res.json();
        if (json?.success) {
          return NextResponse.json({ chart: clean(json.data?.chart), partial: false }, { headers });
        }
      }
    } catch {
      // not reachable: use the temporary way below
    }

    // 2) temporary: group the first rows of the normal search
    const res = await post(`${apiUrl}/api/search/data`, body);
    if (!res.ok) {
      console.error('Trade API status (chart):', res.status);
      return NextResponse.json(
        { error: 'The trade data server could not load the chart.' },
        { status: 502, headers },
      );
    }
    const json = await res.json();
    const rows = Array.isArray(json?.data?.results) ? json.data.results : [];
    return NextResponse.json({ chart: aggregate(rows), partial: true }, { headers });
  } catch (error) {
    console.error('Chart route error:', error);
    return NextResponse.json(
      { error: 'Unable to connect to the trade data server.' },
      { status: 502, headers },
    );
  }
}
