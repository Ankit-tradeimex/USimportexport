import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import LiveSearchPage from '@/views/LiveSearchPage';
import { cmsMetadata } from '@/lib/cms/metadata';
import { isLocale } from '@/lib/i18n';

// the title, description and share image come from CMS -> SEO. The text below is used until it has its own.
export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return cmsMetadata(
    '/search-live-data',
    {
      title: 'Search Live US Import-Export Data – USImportdata',
      description:
        'Search live US import and export shipment records by product, HS code or company. Filter by country and year.',
    },
    locale,
  );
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
  return <LiveSearchPage locale={locale} />;
}
