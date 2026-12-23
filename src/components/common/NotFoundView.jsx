'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Compass, Database, FileText, Search, Ship } from 'lucide-react';
import { parseCompanySlug, parseTermSlug, productName } from '@/lib/dataSlug';

// the pages a visitor is most likely to want instead. Sample wording, needs your review.
const LINKS = [
  {
    icon: Database,
    title: 'US Import Data',
    text: 'Bill of lading records of shipments entering the USA.',
    href: '/us-import-data',
  },
  {
    icon: Ship,
    title: 'US Export Data',
    text: 'Records of shipments leaving the USA for the world.',
    href: '/us-export-data',
  },
  {
    icon: FileText,
    title: 'HS Code Directory',
    text: 'Browse every HS chapter and its codes.',
    href: '/hs-code-directory',
  },
];

const DIGITS = ['4', '0', '4'];
// '/data/us-oil-import-data' or '/company/us-oil-importer' -> { what: 'Oil' }, so the 404 can say what was searched.
// Any other address -> null (the normal 404 text).
function searchedFrom(pathname) {
  const [, kind, raw] = String(pathname || '').split('/');
  if (kind !== 'data' && kind !== 'company') return null;

  let slug = raw || '';
  try {
    slug = decodeURIComponent(slug);
  } catch {
    // keep the raw text
  }

  const term = kind === 'data' ? parseTermSlug(slug) : parseCompanySlug(slug);
  const what = term
    ? [productName(term.product), term.hs ? `HS code ${term.hs}` : ''].filter(Boolean).join(' / ')
    : '';

  return { what };
}

export default function NotFoundView() {
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const searched = searchedFrom(pathname);

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:pt-24">
        {/* background */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(10,49,97,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(10,49,97,0.06)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_35%,black,transparent)] dark:bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)]" />
          <div className="absolute -left-20 top-10 h-80 w-80 rounded-full bg-[#B31942]/10 blur-[110px] dark:bg-[#ff4d6d]/15" />
          <div className="absolute -right-20 top-40 h-96 w-96 rounded-full bg-[#0A3161]/10 blur-[120px] dark:bg-[#4da3ff]/20" />
        </div>

        <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          {/* compass: a needle that swings, inside a slowly turning ring */}
          <div className="relative grid h-28 w-28 place-items-center">
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border-2 border-dashed border-[#B31942]/40 dark:border-[#ff8da0]/40"
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            />
            <motion.span
              aria-hidden="true"
              className="relative grid h-20 w-20 place-items-center rounded-full bg-linear-to-br from-[#B31942] to-[#0A3161] text-white shadow-2xl"
              animate={reduce ? undefined : { rotate: [0, 35, -25, 15, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Compass className="h-9 w-9" strokeWidth={1.6} />
            </motion.span>
          </div>

          {/* the number, each digit rising in turn */}
          <div className="mt-8 flex items-center justify-center gap-1 sm:gap-2" aria-label="404">
            {DIGITS.map((d, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 + i * 0.12, ease: 'easeOut' }}
                className="bg-linear-to-br from-[#B31942] to-[#0A3161] bg-clip-text text-7xl font-semibold leading-none tracking-tight text-transparent sm:text-9xl dark:from-[#ff8da0] dark:to-[#7cc4ff]"
              >
                {d}
              </motion.span>
            ))}
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.5 }}
            className="mt-6 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            {searched ? 'No results found' : 'This page drifted off the map'}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.6 }}
            className="mt-3 max-w-md text-base leading-relaxed text-slate-600 dark:text-white/70"
          >
            {' '}
            {searched ? (
              <>
                We could not find any records
                {searched.what && (
                  <>
                    {' '}
                    for <strong className="text-slate-900 dark:text-white">{searched.what}</strong>
                  </>
                )}
                . Try a different product or HS code, or{' '}
                <Link
                  href="/contact-us"
                  className="font-semibold text-[#B31942] hover:underline dark:text-[#ff8da0]"
                >
                  contact us
                </Link>{' '}
                and we will help you.
              </>
            ) : (
              <>
                The address may have changed, or the page was removed. Try one of the pages below,
                or start again from the home page.
              </>
            )}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="mt-8 flex flex-wrap justify-center gap-3"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-[#B31942] to-[#0A3161] px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.03]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
            <Link
              href="/search-live-data"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#B31942]/40 hover:text-[#B31942] dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:text-[#ff8da0]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search Live Data
            </Link>
          </motion.div>

          {/* useful pages instead */}
          <ul className="mt-14 grid w-full gap-4 text-left sm:grid-cols-3">
            {LINKS.map(({ icon: Icon, title, text, href }, i) => (
              <motion.li
                key={href}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.8 + i * 0.1 }}
              >
                <Link
                  href={href}
                  className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#B31942]/40 hover:shadow-lg dark:border-white/10 dark:bg-transparent dark:bg-linear-to-br dark:from-white/[0.12] dark:to-white/[0.03] dark:shadow-none dark:backdrop-blur-xl"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0A3161]/10 text-[#0A3161] dark:bg-[#4da3ff]/15 dark:text-[#7cc4ff]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-semibold text-slate-900 dark:text-white">{title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-white/65">
                    {text}
                  </p>
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>
    </MotionConfig>
  );
}
