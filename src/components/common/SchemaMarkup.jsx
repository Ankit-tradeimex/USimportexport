'use client';

import { usePathname } from 'next/navigation';

// "/es/about" and "/about/" both mean the page "/about"
function cleanPath(pathname) {
  const withoutLocale = pathname.replace(/^\/(es|pt)(?=\/|$)/, '') || '/';
  return withoutLocale.length > 1 ? withoutLocale.replace(/\/$/, '') : withoutLocale;
}

// adds the schema markup of CMS -> Schema that is set for the page being shown
export default function SchemaMarkup({ items }) {
  const path = cleanPath(usePathname() || '/');
  return items
    .filter((item) => item.paths.includes(path))
    .map((item, i) => (
      <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: item.json }} />
    ));
}
