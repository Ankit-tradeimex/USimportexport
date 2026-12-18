import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import LegalPage from '@/views/LegalPage';
import { cmsMetadata } from '@/lib/cms/metadata';
import { isLocale } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return cmsMetadata(
    '/privacy-policy',
    {
      title: 'Privacy Policy | USImportdata',
      description: 'Your old description here.',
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
  return <LegalPage slug="privacy-policy" locale={locale} />;
}
