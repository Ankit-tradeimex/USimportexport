import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import AboutPage from '@/views/AboutPage';
import { cmsMetadata } from '@/lib/cms/metadata';
import { isLocale } from '@/lib/i18n';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return cmsMetadata('/about', {}, locale);
}

export default function Page({ params }) {
  return (
    <Suspense fallback={null}>
      <AboutRoute params={params} />
    </Suspense>
  );
}

// the first part of the address must be a language (en, es, pt); anything else is a 404
async function AboutRoute({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AboutPage locale={locale} />;
}
