import FaqSection from '@/components/common/FaqSection';
import FaqHero from '@/components/faqs/FaqHero';
import { FAQ_PAGE_DATA } from '@/data/faqData';
import { getFaqs } from '@/lib/cms/faqs';
import { getPageLayout, getSectionContent } from '@/lib/cms/pages';

// The four question blocks. group = the tab of CMS -> FAQs that holds the questions.
// id = the anchor the hero buttons jump to. built-in = what shows when the CMS has no questions yet.
const BLOCKS = {
  about: {
    group: 'faq_about',
    id: 'faq-about',
    questions: FAQ_PAGE_DATA.ABOUT,
    title: 'About USimportdata -',
    highlight: 'US Trade data provide',
  },
  trade_data: {
    group: 'faq_trade_data',
    id: 'faq-trade-data',
    questions: FAQ_PAGE_DATA.US_TRADE_DATA,
    title: 'US Trade Data/',
    highlight: 'US Import-Export Data',
  },
  business: {
    group: 'faq_business',
    id: 'faq-business',
    questions: FAQ_PAGE_DATA.BUSINESS_DATA,
    title: 'Business in ',
    highlight: 'the US',
  },
  pricing: {
    group: 'faq_pricing',
    id: 'faq-pricing',
    questions: FAQ_PAGE_DATA.PRICING,
    title: '',
    highlight: 'Pricing',
  },
};

function block(key) {
  const b = BLOCKS[key];
  return function Block({ content }) {
    return (
      <FaqSection
        content={content}
        faqs={b.questions}
        title={b.title}
        highlight={b.highlight}
        subtitle=""
        image={null}
        id={b.id}
      />
    );
  };
}

// CMS section key -> the component that shows it
const SECTIONS = {
  hero: FaqHero,
  about: block('about'),
  trade_data: block('trade_data'),
  business: block('business'),
  pricing: block('pricing'),
};

// the order the page had before the CMS: used until an order is saved, or when the CMS database is down
const BUILT_IN_ORDER = ['hero', 'about', 'trade_data', 'business', 'pricing'];

// the sections that read their words from the CMS (rich = text-editor fields, they become clean HTML)
const FROM_CMS = {
  hero: { rich: ['text'] },
  about: {},
  trade_data: {},
  business: {},
  pricing: {},
};

// each question block also gets its questions from CMS -> FAQs
const PREPARE = Object.fromEntries(
  Object.entries(BLOCKS).map(([key, b]) => [
    key,
    async (content, locale) => ({ ...(content ?? {}), faqs: await getFaqs(b.group, locale) }),
  ]),
);

const LOCKED = ['hero']; // always first, never hidden

async function resolveOrder() {
  let saved = null;
  try {
    saved = await getPageLayout('faqs');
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

async function readSection(key, fields, locale) {
  try {
    return await getSectionContent('faqs', key, locale, fields);
  } catch (error) {
    console.error('CMS section read failed:', error.message);
    return null;
  }
}

// a failed extra step must not break the page: the block then shows its built-in questions
async function prepare(key, content, locale) {
  if (!PREPARE[key]) return content;
  try {
    return await PREPARE[key](content, locale);
  } catch (error) {
    console.error('CMS section prepare failed:', error.message);
    return content;
  }
}

// `locale` is en, es or pt: the text comes in that language (English where a section has no translation yet)
export default async function FaqPage({ locale = 'en' }) {
  const order = await resolveOrder();
  const contents = await Promise.all(
    order.map(async ({ key }) =>
      prepare(key, await readSection(key, FROM_CMS[key], locale), locale),
    ),
  );

  return (
    <main>
      {order.map(({ key }, i) => {
        const Section = SECTIONS[key];
        return <Section key={key} locale={locale} content={contents[i]} />;
      })}
    </main>
  );
}
