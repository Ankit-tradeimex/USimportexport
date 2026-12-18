import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import TradeDataPage from '@/views/TradeDataPage';
import { TRADE_DATA } from '@/data/tradeData';
import { cmsMetadata } from '@/lib/cms/metadata';
import { isLocale } from '@/lib/i18n';

// the title, description and share image come from CMS -> SEO. The text below is used until it has its own.
export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = TRADE_DATA.export;
  return cmsMetadata(d.path, { title: d.meta.title, description: d.meta.description }, locale);
}

export default function Page({ params }) {
  return (
    <Suspense fallback={null}>
      <Route params={params} />
    </Suspense>
  );
}

// the first part of the address must be a language (en, es, pt); anything else is a 404
async function Route({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <TradeDataPage type="export" locale={locale} />;
}
