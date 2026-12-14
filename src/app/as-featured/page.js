import { Suspense } from 'react';
import Link from 'next/link';

import FeaturedListHero from '@/components/featured/FeaturedListHero';
import FeaturedGrid from '@/components/featured/FeaturedGrid';

import { getFeaturedList } from '@/lib/featured';
import RichText from '@/components/common/RichText';
import { getPageLayout, getSectionContent } from '@/lib/cms/pages';

import { cmsMetadata } from '@/lib/cms/metadata';

export async function generateMetadata() {
  return cmsMetadata('/as-featured', {
    title: 'As Featured | USImportdata',
    description: 'Your old description here.',
  });
}

// Synchronous route component: it only renders the Suspense boundary.
export default function Page() {
  return (
    <Suspense fallback={<ListFallback />}>
      <FeaturedListContent />
    </Suspense>
  );
}

const LOCALE = 'en'; // becomes dynamic when the /es and /pt routes exist
const BUILT_IN_ORDER = ['hero', 'grid', 'cta'];
const LOCKED = ['hero']; // always first, never hidden

// the text typed in the CMS, or the built-in text when the CMS has none
const pick = (value, fallback) =>
  typeof value === 'string' && value.trim() !== '' ? value : fallback;

async function resolveOrder() {
  let saved = null;
  try {
    saved = await getPageLayout('as-featured');
  } catch (error) {
    console.error('CMS layout read failed:', error.message); // the page still opens in its built-in order
  }

  const items = saved ?? BUILT_IN_ORDER.map((key) => ({ key, visible: true }));
  const known = items.filter(
    (item) => BUILT_IN_ORDER.includes(item.key) && !LOCKED.includes(item.key),
  );
  const missing = BUILT_IN_ORDER.filter(
    (key) => !items.some((item) => item.key === key) && !LOCKED.includes(key),
  );

  return [
    ...LOCKED.map((key) => ({ key, visible: true })),
    ...known,
    ...missing.map((key) => ({ key, visible: true })),
  ].filter((item) => item.visible);
}

// the CMS text of one section, or null (the section then shows its built-in text)
async function readSection(page, key, fields) {
  try {
    return await getSectionContent(page, key, LOCALE, fields);
  } catch (error) {
    console.error('CMS section read failed:', error.message);
    return null;
  }
}

async function FeaturedListContent() {
  const [items, order, hero, grid, cta, home] = await Promise.all([
    getFeaturedList(),
    resolveOrder(),
    readSection('as-featured', 'hero'),
    readSection('as-featured', 'grid'),
    readSection('as-featured', 'cta', { rich: ['text'] }),
    // the hero intro is the paragraph of CMS -> Pages -> Home -> As Featured, so it is edited in one place
    readSection('home', 'as_featured', { rich: ['paragraph'] }),
  ]);

  const box = {
    heading: pick(cta?.heading, 'Explore the data behind the headlines'),
    text: pick(
      cta?.text,
      '<p>Search shipment-level US import and export records, the same data that reporters and analysts rely on.</p>',
    ),
    primary: {
      label: pick(cta?.primaryLabel, 'Search Live Data'),
      href: pick(cta?.primaryLink, '/search-live-data'),
    },
    secondary: {
      label: pick(cta?.secondaryLabel, 'Contact Us'),
      href: pick(cta?.secondaryLink, '/contact-us'),
    },
  };

  const sections = {
    hero: (
      <FeaturedListHero
        key="hero"
        count={items.length}
        content={{ ...(hero ?? {}), intro: home?.paragraph }}
      />
    ),
    grid: (
      <section key="grid" className="px-4 py-14 sm:py-16">
        <div className="mx-auto w-full max-w-6xl">
          <FeaturedGrid items={items} cardLabel={pick(grid?.cardLabel, 'Read Full Coverage')} />
        </div>
      </section>
    ),
    cta: (
      <section key="cta" className="px-4 pb-20">
        <div className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl bg-[#07071f] bg-linear-to-br from-[#0a0a2e] via-[#17104d] to-[#0a1a4a] p-8 text-center shadow-2xl sm:p-12">
          <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-[#B31942]/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 -right-10 h-56 w-56 rounded-full bg-[#4da3ff]/25 blur-3xl" />

          <h2 className="relative text-2xl font-semibold text-white sm:text-4xl">{box.heading}</h2>
          <RichText html={box.text} className="relative mx-auto mt-3 max-w-xl text-white/70" />
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href={box.primary.href}
              className="rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0A1A4A] shadow-lg transition hover:scale-[1.03]"
            >
              {box.primary.label}
            </Link>
            <Link
              href={box.secondary.href}
              className="rounded-xl border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              {box.secondary.label}
            </Link>
          </div>
        </div>
      </section>
    ),
  };

  return <>{order.map(({ key }) => sections[key])}</>;
}

function ListFallback() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="h-80 rounded-b-[2.5rem] bg-slate-200 dark:bg-white/10" />
      <div className="mx-auto mt-14 grid max-w-6xl gap-6 px-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-80 rounded-3xl bg-slate-200 dark:bg-white/10" />
        ))}
      </div>
    </div>
  );
}
