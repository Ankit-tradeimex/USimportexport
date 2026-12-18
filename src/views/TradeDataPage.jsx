import { TRADE_DATA } from '@/data/tradeData';
import FaqSection from '@/components/common/FaqSection';
import BenefitsSection from '@/components/trade-data/BenefitsSection';
import BolSampleSection from '@/components/trade-data/BolSampleSection';
import FiveYearSection from '@/components/trade-data/FiveYearSection';
import MajorInfoSection from '@/components/trade-data/MajorInfoSection';
import OverviewSection from '@/components/trade-data/OverviewSection';
import TopCompaniesSection from '@/components/trade-data/TopCompaniesSection';
import TopHsSection from '@/components/trade-data/TopHsSection';
import TopPartnersSection from '@/components/trade-data/TopPartnerSection';
import TopPortsSection from '@/components/trade-data/TopPortsSection';
import TradeHero from '@/components/trade-data/TradeHero';
import { flagSvg } from '@/lib/cms/flags';
import { getPageLayout, getSectionContent } from '@/lib/cms/pages';
import { getFaqs } from '@/lib/cms/faqs';
import { withLocale } from '@/lib/i18n';

// One view for /us-import-data and /us-export-data. The page key in the CMS is the type: "import" or "export".
// Every section is in the CMS except the Bill of Lading sample: it stays in the data file for good
// (it is shared with the company profile page and will later come from an API).

const SECTIONS = {
  hero: ({ data, locale }) => <TradeHero data={data} locale={locale} />,
  overview: ({ data, locale }) => <OverviewSection data={data} locale={locale} />,
  major_info: ({ data, locale }) => <MajorInfoSection data={data} locale={locale} />,
  top_hs: ({ data, locale }) => <TopHsSection data={data} locale={locale} />,
  top_partners: ({ data, locale }) => <TopPartnersSection data={data} locale={locale} />,
  top_ports: ({ data, locale }) => <TopPortsSection data={data} locale={locale} />,
  top_companies: ({ data, locale }) => <TopCompaniesSection data={data} locale={locale} />,
  five_year: ({ data, locale }) => <FiveYearSection data={data} locale={locale} />,
  bol_sample: ({ data, locale }) => <BolSampleSection data={data} locale={locale} />,
  benefits: ({ data, locale }) => <BenefitsSection data={data} locale={locale} />,
  faq: ({ data, content }) => (
    <FaqSection
      content={content}
      faqs={data.faqs?.items}
      subtitle={data.faqs?.subtitle}
      id={`${data.type}-faq`}
      schema
    />
  ),
};

const BUILT_IN_ORDER = [
  'hero',
  'overview',
  'major_info',
  'top_hs',
  'top_partners',
  'top_ports',
  'top_companies',
  'five_year',
  'bol_sample',
  'benefits',
  'faq',
];

// the sections that read from the CMS (rich = text-editor fields, they become clean HTML)
const FROM_CMS = {
  hero: { rich: ['text'] },
  overview: { rich: ['text'] },
  major_info: {},
  top_hs: { rich: ['intro'] },
  top_partners: { rich: ['intro'] },
  top_ports: { images: ['items.*.logo'] },
  top_companies: { images: ['items.*.logo'], rich: ['intro'] },
  five_year: { rich: ['table'] },
  benefits: { images: ['image'] },
  faq: { images: ['image'], rich: ['paragraph'] },
};

// the FAQ questions come from CMS -> FAQs, one group for each page
const FAQ_GROUP = { import: 'import_page', export: 'export_page' };

const LOCKED = ['hero']; // always first, never hidden

async function resolveOrder(type) {
  let saved = null;
  try {
    saved = await getPageLayout(type);
  } catch (error) {
    console.error('CMS layout read failed:', error.message);
  }

  const items = saved ?? BUILT_IN_ORDER.map((key) => ({ key, visible: true }));
  const known = items.filter((item) => SECTIONS[item.key] && !LOCKED.includes(item.key));
  const missing = BUILT_IN_ORDER.filter(
    (key) => !items.some((item) => item.key === key) && !LOCKED.includes(key),
  );

  return [
    ...LOCKED.map((key) => ({ key, visible: true })),
    ...known,
    ...missing.map((key) => ({ key, visible: true })),
  ].filter((item) => item.visible);
}

async function readSection(type, key, fields, locale) {
  try {
    return await getSectionContent(type, key, locale, fields);
  } catch (error) {
    console.error('CMS section read failed:', error.message);
    return null;
  }
}

// extra preparation of a section's content on the server (a failure never breaks the page)
const PREPARE = {
  faq: async (content, type, base, locale) => ({
    ...(content ?? {}),
    paragraph: content?.paragraph ?? (base.faqs?.subtitle ? `<p>${base.faqs.subtitle}</p>` : ''),
    faqs: await getFaqs(FAQ_GROUP[type], locale),
  }),
};

async function prepare(type, key, content, base, locale) {
  if (!PREPARE[key]) return content;
  try {
    return await PREPARE[key](content, type, base, locale);
  } catch (error) {
    console.error('CMS section prepare failed:', error.message);
    return content;
  }
}

// ---------- helpers: CMS text (strings) -> the shapes the components expect ----------

const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const pick = (v, fallback) => (clean(v) ? v : fallback);
const num = (v, fallback) => {
  const n = parseFloat(clean(v));
  return Number.isFinite(n) ? n : fallback;
};
const decimalsOf = (v) => {
  const s = clean(v);
  return s.includes('.') ? s.split('.')[1].length : 0;
};
const flag = (code, name) => {
  if (!code) return '';
  try {
    return flagSvg(code, name) || '';
  } catch {
    return '';
  }
};
const lines = (list) => (Array.isArray(list) ? list : []);
const norm = (s) =>
  String(s ?? '')
    .trim()
    .toLowerCase();

// ---------- the 5-year table: HTML table from the text editor -> years, rows and total ----------

const ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
  '&rsquo;': '’',
};
const cellText = (html) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:amp|lt|gt|quot|#39|nbsp|rsquo);/g, (m) => ENTITIES[m])
    .replace(/\s+/g, ' ')
    .trim();
const cellNumber = (text) => {
  const m = text.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  return m ? parseFloat(m[0]) : NaN;
};

// country name -> 2-letter code, built once from the standard region names
const ALIASES = {
  uk: 'GB',
  'great britain': 'GB',
  england: 'GB',
  usa: 'US',
  'united states of america': 'US',
  korea: 'KR',
  'republic of korea': 'KR',
  uae: 'AE',
  russia: 'RU',
  turkey: 'TR',
  'hong kong': 'HK',
  vietnam: 'VN',
  'viet nam': 'VN',
  czechia: 'CZ',
  'czech republic': 'CZ',
  holland: 'NL',
};
let NAME_TO_CODE = null;
function codeFor(name) {
  if (!NAME_TO_CODE) {
    NAME_TO_CODE = new Map();
    try {
      // English, Spanish and Portuguese names, so a table written in any of the three gets its flags
      for (const lang of ['en', 'es', 'pt']) {
        const names = new Intl.DisplayNames([lang], { type: 'region' });
        for (let a = 65; a <= 90; a++) {
          for (let b = 65; b <= 90; b++) {
            const code = String.fromCharCode(a, b);
            const n = names.of(code);
            if (n && n !== code && !NAME_TO_CODE.has(norm(n))) NAME_TO_CODE.set(norm(n), code);
          }
        }
      }
    } catch {
      /* no region names: flags are simply left out */
    }
  }
  const key = norm(name).replace(/\s*\(.*\)\s*$/, '');
  return ALIASES[key] || NAME_TO_CODE.get(key) || '';
}

// first row: a label, then the years. Middle rows: a country and one value for each year.
// Last row: the total (in trillions). Returns null when the table cannot be read (the built-in data is then used).
function parseFiveYearTable(html) {
  if (!html || !/<table/i.test(html)) return null;
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) =>
    [...m[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => cellText(c[1])),
  );
  if (rows.length < 4) return null; // header + at least 2 countries + total
  const [head, ...rest] = rows;
  const years = head.slice(1).map((c) => (c.match(/\b(?:19|20)\d{2}\b/) || [''])[0]);
  if (years.length < 2 || years.some((y) => !y)) return null;
  const totalRow = rest.pop();
  const parse = (r) => {
    const values = r.slice(1, years.length + 1).map(cellNumber);
    return values.length === years.length && values.every(Number.isFinite) ? values : null;
  };
  const total = parse(totalRow);
  if (!total) return null;
  const countries = rest
    .map((r) => ({ name: r[0], values: parse(r) }))
    .filter((r) => r.name && r.values)
    .slice(0, 12)
    .map((r) => ({ ...r, flag: codeFor(r.name) }));
  if (countries.length < 2) return null;
  return {
    partnersLabel: head[0],
    years: years.map(Number),
    rows: countries,
    total: { label: totalRow[0] || 'Total', values: total },
  };
}

// ---------- one builder per CMS section: returns the part of `data` that section changes ----------

const BUILD = {
  hero(c, base) {
    const crumbs = base.crumbs.map((x, i) =>
      i === base.crumbs.length - 1 ? { ...x, name: pick(c.crumb, x.name) } : x,
    );
    const stats = lines(c.stats).length
      ? lines(c.stats).map((s, i) => ({
          to: num(s.value, base.stats[i]?.to ?? 0),
          decimals: decimalsOf(s.value),
          suffix: s.suffix ?? '',
          label: pick(s.label, base.stats[i]?.label ?? ''),
        }))
      : base.stats;
    return {
      crumbs,
      eyebrow: pick(c.eyebrow, base.eyebrow),
      titleTop: pick(c.titleTop, base.titleTop),
      titleAccent: pick(c.titleAccent, base.titleAccent),
      titleBottom: pick(c.titleBottom, base.titleBottom),
      descriptionHtml: clean(c.text) ? c.text : null,
      primaryCta: {
        label: pick(c.primaryLabel, base.primaryCta.label),
        href: pick(c.primaryLink, base.primaryCta.href),
      },
      secondaryCta: {
        label: pick(c.secondaryLabel, base.secondaryCta.label),
        href: pick(c.secondaryLink, base.secondaryCta.href),
      },
      stats,
      floatCards: lines(c.floatCards).length ? lines(c.floatCards) : base.floatCards,
      legend: pick(c.legend, base.legend),
    };
  },

  overview(c, base) {
    const cards = lines(c.cards).length
      ? lines(c.cards).map((x) => {
          const card = { icon: x.icon || 'cog', text: x.text ?? '' };
          if (clean(x.count)) {
            card.count = {
              to: num(x.count, 0),
              decimals: decimalsOf(x.count),
              suffix: x.suffix ?? '',
            };
          } else {
            card.value = x.value ?? '';
          }
          if (x.icon === 'flag') card.flag = x.country;
          return card;
        })
      : base.overview.cards;
    return {
      overview: {
        title: pick(c.title, base.overview.title),
        html: clean(c.text) ? c.text : null,
        paragraphs: base.overview.paragraphs,
        cards,
      },
    };
  },

  major_info(c, base) {
    return {
      majorInfo: {
        title: pick(c.title, base.majorInfo.title),
        items: lines(c.items).length ? lines(c.items) : base.majorInfo.items,
      },
    };
  },

  top_hs(c, base) {
    const b = base.topHs;
    return {
      topHs: {
        title: pick(c.title, b.title),
        subtitle: c.subtitle ?? b.subtitle,
        intro: b.intro,
        introHtml: clean(c.intro) ? c.intro : null,
        totalLabel: pick(c.totalLabel, b.totalLabel),
        totalValueLabel: c.totalValueLabel,
        shareLabel: c.shareLabel,
        items: lines(c.items).length
          ? lines(c.items).map((i) => ({
              name: i.name,
              hs: i.hs,
              value: num(i.value, 0),
              pct: num(i.pct, 0),
            }))
          : b.items,
      },
    };
  },

  top_partners(c, base) {
    const b = base.topPartners;
    return {
      topPartners: {
        title: pick(c.title, b.title),
        subtitle: c.subtitle ?? b.subtitle,
        intro: b.intro,
        introHtml: clean(c.intro) ? c.intro : null,
        valueLabel: c.valueLabel,
        shareLabel: c.shareLabel,
        items: lines(c.items).length
          ? lines(c.items).map((i) => ({
              name: i.name,
              flag: i.country,
              value: num(i.value, 0),
              pct: num(i.pct, 0),
              note: i.note ?? '',
            }))
          : b.items,
      },
    };
  },
};

BUILD.top_ports = (c, base) => {
  const b = base.topPorts;
  const logos = new Map(b.items.map((i) => [norm(i.name), i.logo]));
  return {
    topPorts: {
      title: pick(c.title, b.title),
      subtitle: c.subtitle ?? b.subtitle,
      amountUnit: c.amountUnit,
      items: lines(c.items).length
        ? lines(c.items).map((i) => ({
            name: i.name,
            amount: clean(i.amount),
            // own logo, else the built-in logo of the same port name, else the anchor icon
            logo: clean(i.logo) ? i.logo : logos.get(norm(i.name)) || '',
          }))
        : b.items,
    },
  };
};

BUILD.top_companies = (c, base) => {
  const b = base.topCompanies;
  const logos = new Map(b.items.map((i) => [norm(i.name), i.logo]));
  return {
    topCompanies: {
      title: pick(c.title, b.title),
      subtitle: c.subtitle ?? b.subtitle,
      intro: b.intro,
      introHtml: clean(c.intro) ? c.intro : null,
      unit: c.unit ?? b.unit,
      totalLabel: c.totalLabel,
      totalNote: c.totalNote,
      items: lines(c.items).length
        ? lines(c.items).map((i) => ({
            name: i.name,
            industry: i.industry ?? '',
            value: num(i.value, 0),
            logo: clean(i.logo) ? i.logo : logos.get(norm(i.name)) || '',
          }))
        : b.items,
    },
  };
};

BUILD.five_year = (c, base) => {
  const parsed = parseFiveYearTable(c.table);
  if (!parsed) {
    console.error('The 5-year table could not be read: the built-in data is shown');
    return {};
  }
  return { fiveYear: { title: pick(c.title, base.fiveYear.title), ...parsed } };
};

BUILD.benefits = (c, base) => {
  const b = base.benefits;
  return {
    benefits: {
      title: pick(c.title, b.title),
      items: lines(c.items).length ? lines(c.items) : b.items,
      image: clean(c.image) ? c.image : b.image,
    },
  };
};

// the flags are drawn on the server for both the CMS and the built-in data
function addFlags(data) {
  const next = { ...data };
  if (next.overview) {
    next.overview = {
      ...next.overview,
      cards: next.overview.cards.map((c) =>
        c.icon === 'flag' ? { ...c, flagSvg: flag(c.flag, '') } : c,
      ),
    };
  }
  if (next.topPartners) {
    next.topPartners = {
      ...next.topPartners,
      items: next.topPartners.items.map((i) => ({ ...i, flagSvg: flag(i.flag, i.name) })),
    };
  }
  if (next.fiveYear) {
    next.fiveYear = {
      ...next.fiveYear,
      rows: next.fiveYear.rows.map((r) => ({ ...r, flagSvg: flag(r.flag, r.name) })),
    };
  }
  return next;
}

// the links of the page keep the visitor's language (the breadcrumb and the two hero buttons)
function localize(data, locale) {
  const fix = (x) =>
    x && typeof x.href === 'string' ? { ...x, href: withLocale(x.href, locale) } : x;
  return {
    ...data,
    crumbs: Array.isArray(data.crumbs) ? data.crumbs.map(fix) : data.crumbs,
    primaryCta: fix(data.primaryCta),
    secondaryCta: fix(data.secondaryCta),
  };
}

// `locale` is en, es or pt: the text comes in that language (English where a section has no translation yet)
export default async function TradeDataPage({ type, locale = 'en' }) {
  const base = TRADE_DATA[type];
  if (!base) return null;

  const order = await resolveOrder(type);
  const contents = await Promise.all(
    order.map(async ({ key }) => {
      if (!FROM_CMS[key]) return null;
      return prepare(type, key, await readSection(type, key, FROM_CMS[key], locale), base, locale);
    }),
  );

  return (
    <>
      {order.map(({ key }, i) => {
        const Section = SECTIONS[key];
        let data = base;
        if (contents[i] && BUILD[key]) {
          try {
            data = { ...base, ...BUILD[key](contents[i], base) };
          } catch (error) {
            console.error('CMS section build failed:', error.message);
          }
        }
        return (
          <Section
            key={key}
            data={localize(addFlags(data), locale)}
            content={contents[i]}
            locale={locale}
          />
        );
      })}
    </>
  );
}
