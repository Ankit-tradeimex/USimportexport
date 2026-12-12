import AiSearchPage from '@/views/AiSearchPage';
import { cmsMetadata } from '@/lib/cms/metadata';
import { Suspense } from 'react';

// the title, description and share image come from CMS -> SEO. The text below is used until it has its own.
export async function generateMetadata() {
  return cmsMetadata('/ai-search', {
    title: 'AI Search | Search US Import-Export Data in Any Language – USImportdata',
    description:
      'Ask for US import or export data in your own words and any language. Our AI sets the filters and finds matching shipment records instantly.',
  });
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AiSearchPage />
    </Suspense>
  );
}
