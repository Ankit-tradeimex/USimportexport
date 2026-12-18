import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import AiSearchPage from '@/views/AiSearchPage';
import { cmsMetadata } from '@/lib/cms/metadata';
import { isLocale } from '@/lib/i18n';

// the title, description and share image come from CMS -> SEO. The text below is used until it has its own.
export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return cmsMetadata(
    '/ai-search',
    {
      title: 'AI Search | Search US Import-Export Data in Any Language – USImportdata',
      description:
        'Ask for US import or export data in your own words and any language. Our AI sets the filters and finds matching shipment records instantly.',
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
  return <AiSearchPage locale={locale} />;
}
