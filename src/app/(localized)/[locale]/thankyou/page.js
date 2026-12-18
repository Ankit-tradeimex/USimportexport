import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Check } from 'lucide-react';
import { PASS_COOKIE, readThankyouPass } from '@/lib/thankyou';
import { isLocale, withLocale } from '@/lib/i18n';

// only opens with a valid, recent pass set by the contact form; everything else goes back to the form
export const metadata = {
  title: 'Thank you | USImportdata',
  robots: { index: false, follow: false },
};

// Synchronous page: it only renders the Suspense boundary.
export default function ThankYouPage({ params }) {
  return (
    <Suspense fallback={<ThankYouFallback />}>
      <ThankYouContent params={params} />
    </Suspense>
  );
}

// reads the cookie per visit, inside Suspense
async function ThankYouContent({ params }) {
  await connection(); // this page is checked per visit (cookie and time), so it renders at request time
  const { locale } = await params;
  if (!isLocale(locale)) notFound(); // the first part of the address must be a language
  const jar = await cookies();
  const ref = readThankyouPass(jar.get(PASS_COOKIE)?.value);
  if (!ref) redirect(withLocale('/contact-us', locale));

  return (
    <main className="relative grid min-h-[70vh] place-items-center overflow-hidden px-4 py-20">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#B31942]/10 blur-[110px] dark:bg-[#ff4d6d]/15" />
        <div className="absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#0A3161]/10 blur-[120px] dark:bg-[#4da3ff]/20" />
      </div>

      <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl sm:p-10 dark:border-white/10 dark:bg-transparent dark:bg-linear-to-br dark:from-white/[0.12] dark:to-white/[0.03] dark:backdrop-blur-xl">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
          <Check className="h-8 w-8" aria-hidden="true" />
        </span>

        <h1 className="mt-5 text-2xl font-semibold text-slate-900 dark:text-white">
          Thank you, we got your message
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-white/70">
          Your reference number is{' '}
          <strong className="text-slate-900 dark:text-white">#{ref}</strong>. Please keep it for
          your records.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-white/70">
          Our team will review your requirement and get back to you by email.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href={withLocale('/', locale)}
            className="rounded-xl bg-linear-to-r from-[#B31942] to-[#0A3161] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:scale-[1.02]"
          >
            Back to Home
          </Link>
          <Link
            href={withLocale('/search-live-data', locale)}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-white/25 dark:text-white dark:hover:bg-white/10"
          >
            Search Live Data
          </Link>
        </div>
      </div>
    </main>
  );
}

// shown for a moment while the cookie is read
function ThankYouFallback() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 py-20" aria-hidden="true">
      <div className="h-64 w-full max-w-lg animate-pulse rounded-3xl bg-slate-200 dark:bg-white/10" />
    </div>
  );
}
