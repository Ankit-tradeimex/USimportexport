'use client';

import { MotionConfig, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Globe2 } from 'lucide-react';
// SVG flags (they render on every OS, unlike flag emojis on Windows)
import { AE, BR, CN, DE, GB, IN, JP, KR, MX, NL, SG, VN } from 'country-flag-icons/react/3x2';
import AnimatedText from '../utils/AnimatedText';
import RichText from '../common/RichText';

/* ------------------------------------------------------------------ */
/* Built-in content: shown until the CMS has its own                   */
/* (CMS -> Pages -> Home -> Countries)                                 */
/* ------------------------------------------------------------------ */
const DEFAULTS = {
  badge: 'Global Coverage',
  heading: 'Browse more',
  highlight: 'countries',
  paragraph:
    '<p>Explore US trade data by partner country and see who is buying from and selling to the United States.</p>',
  buttonLabel: 'View all countries',
  buttonLink: '/countries',
  cardSubtitle: 'Import & Export data',
  cardAction: 'Explore',
};

const COUNTRIES = [
  { name: 'China', href: '/country/china', Flag: CN },
  { name: 'India', href: '/country/india', Flag: IN },
  { name: 'Vietnam', href: '/country/vietnam', Flag: VN },
  { name: 'Mexico', href: '/country/mexico', Flag: MX },
  { name: 'Germany', href: '/country/germany', Flag: DE },
  { name: 'Japan', href: '/country/japan', Flag: JP },
  { name: 'South Korea', href: '/country/south-korea', Flag: KR },
  { name: 'United Kingdom', href: '/country/united-kingdom', Flag: GB },
  { name: 'Netherlands', href: '/country/netherlands', Flag: NL },
  { name: 'Brazil', href: '/country/brazil', Flag: BR },
  { name: 'United Arab Emirates', href: '/country/united-arab-emirates', Flag: AE },
  { name: 'Singapore', href: '/country/singapore', Flag: SG },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 28, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

// c.Flag = a built-in flag component, c.flagSvg = a flag picture from the CMS
function CountryCard({ c, subtitle, action }) {
  const { Flag } = c;
  return (
    <motion.li variants={item}>
      <motion.a
        href={c.href}
        target={c.newTab ? '_blank' : undefined}
        rel={c.newTab ? 'noopener noreferrer' : undefined}
        whileHover={{ y: -8 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="group relative flex h-full flex-col items-center overflow-hidden rounded-3xl border border-neutral-200 bg-white px-4 pb-6 pt-7 text-center transition-[border-color,box-shadow] duration-300 hover:border-[#B31942]/60 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#B31942]/50 dark:border-white/10 dark:bg-transparent dark:bg-linear-to-br dark:from-white/[0.12] dark:to-white/[0.03] dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)] dark:backdrop-blur-xl dark:hover:border-white/25 dark:hover:shadow-[0_12px_48px_rgba(77,163,255,0.25)]"
      >
        {/* soft glow behind the flag */}

        {/* flag */}
        <div className="relative">
          <div className="absolute -inset-1.5 rounded-full bg-linear-to-r from-[#B31942] to-[#0A3161] opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:to-[#4da3ff]" />
          <div className="relative h-20 w-20 overflow-hidden rounded-full border-4 border-white bg-neutral-100 shadow-[0_8px_24px_rgba(20,20,60,0.18)] dark:border-white/20 dark:bg-white/10 dark:shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-105 group-hover:rotate-[-4deg]">
            {c.flagSvg ? (
              <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: c.flagSvg }} />
            ) : Flag ? (
              <Flag title={c.name} preserveAspectRatio="xMidYMid slice" className="h-full w-full" />
            ) : (
              <Globe2 className="h-full w-full p-4 text-neutral-400" aria-hidden="true" />
            )}
          </div>
        </div>

        <h3 className="relative mt-5 text-[15px] font-semibold leading-snug tracking-tight text-neutral-950 dark:text-white">
          {c.name}
        </h3>
        {subtitle ? (
          <p className="relative mt-1 text-xs text-neutral-500 dark:text-slate-400">{subtitle}</p>
        ) : null}

        {action ? (
          <span className="relative mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#B31942] dark:text-[#ff7a90] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:translate-y-1">
            {action}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        ) : null}
      </motion.a>
    </motion.li>
  );
}

// the CMS value when the CMS has published this section, otherwise the built-in one
const pick = (content, key) =>
  content && content[key] !== undefined && content[key] !== null ? content[key] : DEFAULTS[key];

// `content` is the published Countries section from the CMS (cards already carry their flag picture), or null
export default function CountriesSection({ content = null }) {
  const badge = pick(content, 'badge');
  const heading = pick(content, 'heading');
  const highlight = pick(content, 'highlight');
  const paragraph = pick(content, 'paragraph'); // HTML from the text editor
  const buttonLabel = pick(content, 'buttonLabel');
  const buttonLink = pick(content, 'buttonLink') || DEFAULTS.buttonLink;
  const subtitle = pick(content, 'cardSubtitle');
  const action = pick(content, 'cardAction');

  const countries = Array.isArray(content?.items)
    ? content.items
        .filter((it) => it && it.name)
        .map((it) => ({
          name: it.name,
          href: it.link || '#',
          newTab: it.target === 'new',
          flagSvg: it.flagSvg,
        }))
    : COUNTRIES;

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden bg-white px-6 py-20 dark:bg-slate-950 lg:px-10 lg:py-28">
        {/* <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cfdbea_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_45%,black,transparent)]" />
        <div className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-[#5DBAF6]/20 blur-3xl" /> */}

        {/* dark mode only: faint grid + colored glows behind the glass cards */}
        <div className="pointer-events-none absolute inset-0 hidden dark:block">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_50%,black,transparent)]" />
          <div className="absolute left-[6%] top-[38%] h-72 w-72 rounded-full bg-[#4da3ff]/20 blur-[110px]" />
          <div className="absolute left-[38%] top-[48%] h-64 w-64 rounded-full bg-[#ff4d6d]/15 blur-[110px]" />
          <div className="absolute right-[6%] top-[40%] h-72 w-72 rounded-full bg-[#4da3ff]/20 blur-[110px]" />
          <div className="absolute bottom-[12%] left-[24%] h-60 w-60 rounded-full bg-[#ff4d6d]/15 blur-[110px]" />
          <div className="absolute left-1/2 top-0 h-56 w-[55%] -translate-x-1/2 rounded-full bg-[#4da3ff]/15 blur-[110px]" />
        </div>

        <div className="relative mx-auto max-w-7xl">
          {/* header */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="mx-auto max-w-3xl text-center"
          >
            {badge ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-600 dark:border-white/10 dark:bg-white/5 dark:text-sky-200 dark:backdrop-blur">
                <Globe2 className="h-3 w-3 text-[#B31942] dark:text-[#ff7a90]" aria-hidden="true" />
                {badge}
              </span>
            ) : null}
            {/* <h2 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-neutral-950 sm:text-5xl">
              Browse more{" "}
              <span className="bg-linear-to-r from-[#B31942] to-[#0A3161] bg-clip-text text-transparent">
                countries
              </span>
            </h2> */}
            <AnimatedText
              key={`${heading}|${highlight}`}
              text={heading}
              highlight={highlight}
              className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-neutral-950 dark:text-white sm:text-5xl"
              delay={0.2}
              stagger={0.08}
              duration={0.7}
            />
            <RichText
              html={paragraph}
              className="mt-4 text-base leading-relaxed text-neutral-600 dark:text-slate-400"
            />
          </motion.div>

          {/* flags grid */}
          <motion.ul
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-6"
          >
            {countries.map((c, i) => (
              <CountryCard key={`${c.name}-${i}`} c={c} subtitle={subtitle} action={action} />
            ))}
          </motion.ul>

          {/* view all */}
          {buttonLabel ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-12 flex justify-center"
            >
              <a
                href={buttonLink}
                className="group inline-flex items-center gap-2 rounded-xl bg-[#1a1a3a] px-7 py-3.5 text-sm font-medium text-white shadow-[0_10px_30px_rgba(26,26,58,0.25)] transition hover:bg-[#2a2a55] focus:outline-none focus:ring-4 focus:ring-[#5DBAF6]/40 dark:border dark:border-white/20 dark:bg-white/10 dark:shadow-none dark:backdrop-blur dark:hover:bg-white/20"
              >
                {buttonLabel}
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
            </motion.div>
          ) : null}
        </div>
      </section>
    </MotionConfig>
  );
}
