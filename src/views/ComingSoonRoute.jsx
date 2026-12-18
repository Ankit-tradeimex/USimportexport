import { Suspense } from 'react';
import { notFound } from 'next/navigation';

import ComingSoon from '@/components/common/ComingSoon';
import { comingSoonFor } from '@/data/comingSoon';

/*
  "Coming Soon" for pages that are not built yet. Only the paths listed in data/comingSoon.js show it,
  everything else is a normal 404. It is used by the catch-all page and by the first part of the address
  that is not a language (for example /some-page), which would otherwise be read as a language.
*/

// For generateMetadata. It stays outside the page's Suspense boundary.
export function comingSoonMetadata(slug) {
  const page = comingSoonFor(slug);
  if (!page) return {};

  return {
    title: `${page.title} - Coming Soon | USImportdata`,
    robots: { index: false, follow: true }, // do not index a placeholder
  };
}

// Used when the address parts are already known.
export async function ComingSoonContent({ slug }) {
  const page = comingSoonFor(slug);
  if (!page) notFound();

  return (
    <ComingSoon title={page.title} text={page.text} stage={page.stage} features={page.features} />
  );
}

async function FromParams({ params }) {
  const { slug } = await params;
  return <ComingSoonContent slug={slug} />;
}

// Synchronous route component: it only renders the Suspense boundary. The route params are read inside it.
export default function ComingSoonPage({ params }) {
  return (
    <Suspense fallback={<ComingSoonFallback />}>
      <FromParams params={params} />
    </Suspense>
  );
}

// Shown for a moment while the params load: a quiet placeholder in the same shape as the hero.
export function ComingSoonFallback() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4" aria-hidden="true">
      <div className="flex w-full max-w-md animate-pulse flex-col items-center gap-5">
        <div className="h-24 w-24 rounded-full bg-slate-200 dark:bg-white/10" />
        <div className="h-6 w-32 rounded-full bg-slate-200 dark:bg-white/10" />
        <div className="h-12 w-3/4 rounded-xl bg-slate-200 dark:bg-white/10" />
        <div className="h-4 w-2/3 rounded-full bg-slate-200 dark:bg-white/10" />
      </div>
    </div>
  );
}
