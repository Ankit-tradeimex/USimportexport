'use client';

import { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { splitLocale } from '@/lib/i18n';

// adds the schema markup of CMS -> Schema that is set for the page being shown.
// The address is only known when a visitor asks for the page, so it is read inside a Suspense.
export default function SchemaMarkup({ items }) {
  return (
    <Suspense fallback={null}>
      <Markup items={items} />
    </Suspense>
  );
}

function Markup({ items }) {
  // "/es/about", "/en/about" and "/about" all mean the page "/about"
  const { path } = splitLocale(usePathname() || '/');
  const clean = path.length > 1 ? path.replace(/\/$/, '') : path;
  return items
    .filter((item) => item.paths.includes(clean))
    .map((item, i) => (
      <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: item.json }} />
    ));
}
