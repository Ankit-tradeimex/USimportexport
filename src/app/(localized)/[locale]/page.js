import { Suspense } from 'react';
import Home from '@/views/Home';
import { ComingSoonContent, comingSoonMetadata } from '@/views/ComingSoonRoute';
import { cmsMetadata } from '@/lib/cms/metadata';
import { isLocale } from '@/lib/i18n';

// "/es" and "/pt" are the home page in that language. A first part of the address that is not a
// language (for example /some-page) is a one-segment address, so it ends up here too: it goes to the
// same Coming soon / 404 logic as the catch-all page.
export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return comingSoonMetadata([locale]);
  return cmsMetadata('/', {}, locale);
}

export default function HomePage({ params }) {
  return (
    <Suspense fallback={null}>
      <HomeRoute params={params} />
    </Suspense>
  );
}

async function HomeRoute({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return <ComingSoonContent slug={[locale]} />;

  return (
    <main>
      <Home locale={locale} />
    </main>
  );
}

export { ComingSoonFallback }; // not used here; keeps the import tidy for the next step
