'use client';

import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe2 } from 'lucide-react';
import { LOCALES, LOCALE_LABELS, isLocalizedPath, splitLocale, withLocale } from '@/lib/i18n';

// A small menu to open the same page in another language.
// It uses normal links (the whole page reloads): the page is rebuilt in the new language, which also
// avoids a theme script warning that React shows when the layout re-renders in the browser.
// It shows only on pages that exist in every language (not on data, company or blog pages).
// The address is only known when a visitor asks for the page, so it is read inside a Suspense.
export default function LanguageSwitcher(props) {
  return (
    <Suspense fallback={null}>
      <Switcher {...props} />
    </Suspense>
  );
}

function Switcher({ locale, align = 'right', className = '' }) {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const { path } = splitLocale(pathname);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      if (event.type === 'mousedown' && box.current?.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  if (!isLocalizedPath(path)) return null;

  return (
    <div ref={box} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Change language"
        className="flex items-center gap-1.5 font-heading text-sm font-semibold text-black transition-colors hover:text-[#B31942] dark:text-white"
      >
        <Globe2 size={17} aria-hidden="true" />
        {locale.toUpperCase()}
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ul
          className={`absolute top-full z-50 mt-3 min-w-40 overflow-hidden rounded-xl border border-slate-100 bg-white p-1.5 shadow-[0_15px_50px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-slate-900 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {LOCALES.map((code) => (
            <li key={code}>
              <a
                href={withLocale(path, code)}
                hrefLang={code}
                lang={code}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-[#fff0f086] hover:text-[#B31942] dark:text-white dark:hover:bg-white/10"
              >
                {LOCALE_LABELS[code]}
                {code === locale && <Check size={15} aria-hidden="true" />}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
