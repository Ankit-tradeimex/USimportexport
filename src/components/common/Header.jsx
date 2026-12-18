'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Menu, X, ChevronDown, Ship, Globe2, ArrowUpRight, Sparkles } from 'lucide-react';
import ThemeToggle from '../utils/ThemeToggle';
import LanguageSwitcher from './LanguageSwitcher';
import { withLocale } from '@/lib/i18n';

/*
  The menu comes from the CMS (Navigation -> Header). An item with sub-links becomes a dropdown.
  If the CMS has no header menu, or its database is down, this built-in menu is used instead.
*/
const FALLBACK_NAV = [
  { label: 'About', url: '/about', newTab: false, children: [] },
  {
    label: 'Data',
    url: '#',
    newTab: false,
    children: [
      { label: 'US Import Data', url: '/us-import-data', newTab: false },
      { label: 'US Export Data', url: '/us-export-data', newTab: false },
    ],
  },
  { label: 'Search Live Data', url: '/search-live-data', newTab: false, children: [] },
  { label: 'Faqs', url: '/faqs', newTab: false, children: [] },
  { label: 'Blogs', url: '/blogs', newTab: false, children: [] },
  { label: 'Contact Us', url: '/contact-us', newTab: false, children: [] },
];

// the CMS has no description or icon for a sub-link, so they are kept here, by address
const DROPDOWN_META = {
  '/us-import-data': {
    description: 'Explore incoming shipments and US import records.',
    icon: Ship,
  },
  '/us-export-data': {
    description: 'Discover outgoing shipments and export records.',
    icon: Globe2,
  },
};
const metaFor = (url) => DROPDOWN_META[url] ?? { description: '', icon: ArrowUpRight };

const AI_SEARCH_URL = '/ai-search'; // the highlighted pill below is built in, so it is skipped in the menu

const linkProps = (item) => (item.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {});

function DesktopDropdown({ item, locale }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
        }}
        aria-expanded={open}
        aria-haspopup="true"
        className={`flex items-center gap-1.5 font-heading text-base font-semibold transition-colors ${
          open ? 'text-[#B31942]' : 'text-black dark:text-white hover:text-[#B31942]'
        }`}
      >
        {item.label}
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <div
        className={`absolute left-1/2 top-full z-50 w-[390px] -translate-x-1/2 pt-5 transition-all duration-200 ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-2 opacity-0'
        }`}
      >
        <div className="rounded-2xl border border-slate-100 bg-white dark:bg-slate-900 dark:border-white/10 p-3 shadow-[0_15px_50px_rgba(15,23,42,0.12)]">
          <div className="px-3 pb-3 pt-2">
            <p className="font-heading text-xs font-bold uppercase tracking-wider text-slate-400">
              Explore Trade Data
            </p>
          </div>

          {item.children.map((child) => {
            const { description, icon: Icon } = metaFor(child.url);

            return (
              <Link
                key={`${child.label}-${child.url}`}
                href={withLocale(child.url, locale)}
                {...linkProps(child)}
                onClick={() => setOpen(false)}
                className="group flex items-center gap-4 rounded-xl p-3 transition-all hover:bg-[#fff0f086] dark:hover:bg-white/10"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#feeaea] text-[#B31942] transition-colors group-hover:bg-[#fcd8d8]">
                  <Icon size={23} strokeWidth={1.8} />
                </div>

                <div className="flex-1">
                  <p className="font-heading text-sm font-bold text-slate-800 dark:text-white transition-colors group-hover:text-[#B31942]">
                    {child.label}
                  </p>
                  {description && (
                    <p className="mt-1 font-body text-xs leading-relaxed text-slate-500 dark:text-white/70">
                      {description}
                    </p>
                  )}
                </div>

                <ArrowUpRight
                  size={17}
                  className="text-slate-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#B31942]"
                />
              </Link>
            );
          })}

          <div className="mt-2 border-t border-slate-100 dark:border-white/10 px-3 py-3">
            <p className="font-body text-xs text-slate-500 dark:text-white/70">
              Access US trade intelligence in one place.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileDropdown({ item, onNavigate, locale }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-3 font-heading text-sm font-semibold text-slate-700 dark:text-white transition-colors hover:text-[#B31942]"
        aria-expanded={open}
      >
        {item.label}
        <ChevronDown size={18} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="mb-3 flex flex-col gap-1 pl-3">
          {item.children.map((child) => {
            const { description, icon: Icon } = metaFor(child.url);

            return (
              <Link
                key={`${child.label}-${child.url}`}
                href={withLocale(child.url, locale)}
                {...linkProps(child)}
                onClick={onNavigate}
                className="flex items-center gap-3 rounded-lg p-3 hover:bg-[#F0F8FE]"
              >
                <Icon size={19} className="text-[#B31942]" />

                <div>
                  <p className="font-heading text-sm font-semibold text-slate-800 dark:text-white transition-colors hover:text-[#B31942]">
                    {child.label}
                  </p>
                  {description && (
                    <p className="font-body text-xs text-slate-500 dark:text-white/70">
                      {description}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Logo({ settings }) {
  const light = settings.logoLight ?? settings.logoDark;
  const dark = settings.logoDark ?? settings.logoLight;
  const alt = settings.siteName || 'US TradeData Logo';

  if (!light) {
    return <Image src="/assets/logos/logo.png" alt={alt} width={120} height={55} priority />;
  }

  const different = dark !== light;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={light}
        alt={alt}
        className={`h-[70px] w-[180px] object-contain ${different ? 'dark:hidden' : ''}`}
      />
      {different && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={dark} alt={alt} className="hidden h-[70px] w-[180px] object-contain dark:block" />
      )}
    </>
  );
}

export default function Navbar({ nav = [], settings = {}, locale = 'en' }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = (nav.length > 0 ? nav : FALLBACK_NAV).filter((i) => i.url !== AI_SEARCH_URL);
  const loginUrl = settings.loginUrl || '/login';
  const signupUrl = settings.signupUrl || '/register';

  return (
    <header className="sticky top-0 z-50 w-full bg-white dark:bg-transparent backdrop-blur-md">
      <nav className="mx-auto flex w-full items-center justify-between px-5 py-3 lg:px-10">
        {/* Logo */}
        <Link href={withLocale('/', locale)} className="shrink-0">
          <Logo settings={settings} />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 lg:flex">
          {items.map((item) =>
            item.children.length > 0 ? (
              <DesktopDropdown key={`${item.label}-${item.url}`} item={item} locale={locale} />
            ) : (
              <Link
                key={`${item.label}-${item.url}`}
                href={withLocale(item.url, locale)}
                {...linkProps(item)}
                className="font-heading text-base font-semibold text-black dark:text-white transition-colors hover:text-[#B31942]"
              >
                {item.label}
              </Link>
            ),
          )}

          {/* AI Live Search - Featured Navigation Link */}
          <Link
            href={withLocale(AI_SEARCH_URL, locale)}
            className="group relative inline-flex items-center gap-1 overflow-hidden rounded-full border border-[#B31942]/20 bg-gradient-to-r from-[#fff3f5] via-white to-[#eef6ff] px-2 py-2 font-heading text-sm font-bold text-[#0A3161] shadow-sm transition-all duration-300 hover:border-[#B31942]/40 hover:shadow-[0_8px_25px_rgba(179,25,66,0.15)] dark:border-white/15 dark:from-[#B31942]/20 dark:via-slate-900 dark:to-[#0A3161]/50 dark:text-white"
          >
            {/* Animated glow */}
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent transition-transform duration-700 group-hover:translate-x-full dark:via-white/10" />

            <span className="relative grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-[#B31942] to-[#0A3161] text-white shadow-md">
              <Sparkles size={10} />
            </span>

            <span className="relative whitespace-nowrap text-[13px]">AI Live Search</span>
          </Link>
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-6 lg:flex">
          <LanguageSwitcher locale={locale} />
          <ThemeToggle />
          <Link
            href={loginUrl}
            className="font-heading text-base font-semibold text-black dark:text-white transition hover:text-[#B31942]"
          >
            Login
          </Link>

          <Link
            href={signupUrl}
            className="flex items-center gap-2 rounded-lg gradient px-5 py-3 font-heading text-sm font-bold text-white shadow-sm transition-all hover:shadow-md"
          >
            Get Started
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-3 lg:hidden">
          <LanguageSwitcher locale={locale} />
          <ThemeToggle />

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 lg:hidden"
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="bg-white dark:bg-slate-950 px-5 py-5 shadow-lg lg:hidden">
          <div className="flex flex-col">
            {items.map((item) =>
              item.children.length > 0 ? (
                <MobileDropdown
                  key={`${item.label}-${item.url}`}
                  item={item}
                  locale={locale}
                  onNavigate={() => setMobileOpen(false)}
                />
              ) : (
                <Link
                  key={`${item.label}-${item.url}`}
                  href={withLocale(item.url, locale)}
                  {...linkProps(item)}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 font-heading text-sm font-semibold text-slate-700 dark:text-white transition-colors hover:text-[#B31942]"
                >
                  {item.label}
                </Link>
              ),
            )}

            {/* Mobile Actions */}
            <div className="mt-4 flex flex-col gap-3">
              <Link
                href={loginUrl}
                onClick={() => setMobileOpen(false)}
                className="py-2 font-heading text-sm font-semibold text-slate-700 dark:text-white transition hover:text-[#B31942]"
              >
                Login
              </Link>

              <Link
                href={signupUrl}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg gradient px-5 py-3 text-center font-heading text-sm font-bold text-white"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
