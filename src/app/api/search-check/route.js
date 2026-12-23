import { NextResponse } from 'next/server';
import { isValidHs } from '@/lib/dataSlug';

export async function GET(req) {
  const sp = new URL(req.url).searchParams;

  const tradeType = sp.get('tradeType') === 'export' ? 'export' : 'import';

  const resultType = sp.get('resultType') === 'company' ? 'company' : 'data';

  const product = (sp.get('product') ?? '').trim().slice(0, 100);
  const hs = (sp.get('hs') ?? '').replace(/\D/g, '');

  const country = (sp.get('country') ?? '').trim();
  const port = (sp.get('port') ?? '').trim();

  const headers = {
    'Cache-Control': 'no-store',
  };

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

  try {
    const apiUrl = process.env.TRADE_API_URL;

    if (!apiUrl) {
      throw new Error('TRADE_API_URL is not configured.');
    }

    // companies and shipment data are two different endpoints on the backend
    const isCompany = resultType === 'company';

    const response = await fetch(
      `${apiUrl.replace(/\/+$/, '')}${isCompany ? '/api/search/company' : '/api/search/data'}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(
          isCompany
            ? {
                tradeType,
                entityType: 'company',
                productDesc: product,
                hsCode: hs,
                companyName: '',
              }
            : {
                tradeType,
                entityType: 'data',
                productDesc: product,
                hsCode: hs,
                filters: {
                  country,
                  port,
                },
              },
        ),
        cache: 'no-store',
      },
    );

    if (!response.ok) {
      console.error('Trade API status:', response.status);

      return NextResponse.json(
        { error: 'The trade data server could not process your search.' },
        { status: 502, headers },
      );
    }

    const apiResult = await response.json();

    if (!apiResult.success) {
      return NextResponse.json(
        { error: 'Search is not available right now. Please try again.' },
        { status: 502, headers },
      );
    }

    const data = apiResult.data ?? {};
    const results = Array.isArray(data.results) ? data.results : [];

    // the data endpoint sends totalRecords, the company endpoint sends totalCounts
    const apiTotal = Number(data.totalRecords) || Number(data.totalCounts) || 0;
    const found = results.length > 0 || apiTotal > 0;

    // Only accept a relative URL from the backend.
    const destination =
      typeof data.url === 'string' &&
      data.url.length > 0 &&
      !data.url.startsWith('//') &&
      !data.url.includes('://')
        ? `/${data.url.replace(/^\/+/, '')}`
        : null;

    return NextResponse.json(
      {
        found,
        url: found ? destination : null,
        totalRecords: apiTotal || results.length,
        message: found ? apiResult.message : 'No matching records found.',
      },
      { headers },
    );
  } catch (error) {
    console.error('Search check error:', error);

    return NextResponse.json(
      { error: 'Unable to connect to the trade data server.' },
      { status: 502, headers },
    );
  }
}
