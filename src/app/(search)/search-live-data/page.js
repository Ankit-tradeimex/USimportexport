import LiveSearchPage from '@/views/LiveSearchPage';
import { cmsMetadata } from '@/lib/cms/metadata';
import { Suspense } from 'react';

// the title, description and share image come from CMS -> SEO. The text below is used until it has its own.
export async function generateMetadata() {
  return cmsMetadata('/search-live-data', {
    title: 'Search Live US Import-Export Data – USImportdata',
    description:
      'Search live US import and export shipment records by product, HS code or company. Filter by country and year.',
  });
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LiveSearchPage />
    </Suspense>
  );
}
