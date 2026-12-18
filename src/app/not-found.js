import { Suspense } from 'react';
import NotFoundView from '@/components/common/NotFoundView';

// Shown for any address that does not exist on the public site (Next.js returns the 404 status itself).
export const metadata = {
  title: 'Page not found | USImportdata',
  robots: { index: false, follow: true },
};

// Synchronous page: it only renders the Suspense boundary.
export default function NotFound() {
  return (
    <Suspense fallback={<NotFoundFallback />}>
      <NotFoundView />
    </Suspense>
  );
}

// quiet placeholder with the same shape as the 404 view, shown only for a moment
function NotFoundFallback() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4" aria-hidden="true">
      <div className="flex w-full max-w-md animate-pulse flex-col items-center gap-5">
        <div className="h-20 w-20 rounded-full bg-slate-200 dark:bg-white/10" />
        <div className="h-20 w-3/4 rounded-2xl bg-slate-200 dark:bg-white/10" />
        <div className="h-6 w-2/3 rounded-full bg-slate-200 dark:bg-white/10" />
        <div className="h-4 w-1/2 rounded-full bg-slate-200 dark:bg-white/10" />
      </div>
    </div>
  );
}
