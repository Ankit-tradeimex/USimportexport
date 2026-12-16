import { NextResponse } from 'next/server';
import { checkSearch } from '@/lib/dataCheck';
import { isValidHs } from '@/lib/dataSlug';

// Tells the search form whether there is data BEFORE a page is opened.
// An empty search returns { found: false }, so no data page is created for it.
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const tradeType = sp.get('tradeType') === 'export' ? 'export' : 'import';
  const resultType = sp.get('resultType') === 'company' ? 'company' : 'data';
  const product = (sp.get('product') ?? '').trim().slice(0, 100);
  const hs = (sp.get('hs') ?? '').replace(/\D/g, '');

  if (!product && !hs) {
    return NextResponse.json(
      { error: 'Enter a product, an HS code, or both.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }
  if (hs && !isValidHs(hs)) {
    return NextResponse.json(
      { error: 'HS code must have 2, 4, 6, 8 or 10 digits.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const result = checkSearch({ tradeType, resultType, product, hs });
  return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
