import FaqSection from '@/components/common/FaqSection';
import TestimonialsSection from '@/components/common/TestimonialSection';
import AiTradeIntelligenceSection from '@/components/common/AiTradeIntelligenceSection';
import AsFeatured from '@/components/home/AsFeatured';
import BlogSection from '@/components/home/BlogSection';
import BolSection from '@/components/home/BolSection';
import CountriesSection from '@/components/home/CountriesSection';
import FeaturesSection from '@/components/home/FeaturesSection';
import HappyClients from '@/components/home/HappyClients';
import Hero from '@/components/home/Hero';
import SearchToggle from '@/components/home/SearchToggle';
import TimelineSection from '@/components/home/TimelineSection';
import TradeDataSection from '@/components/home/TradeDataSection';
import { getPageLayout, getSectionContent } from '@/lib/cms/pages';
import { flagSvg } from '@/lib/cms/flags';
import { getFaqs } from '@/lib/cms/faqs';
import { getHomeClients } from '@/lib/cms/clients';
import { getTestimonials } from '@/lib/cms/testimonials';
import { getHomeFeatured } from '@/lib/featured';
import { getShared } from '@/lib/cms/shared';

// CMS section key -> the component that shows it
const SECTIONS = {
  hero: Hero,
  search: SearchToggle,
  why_choose_us: FeaturesSection,
  as_featured: AsFeatured,
  ai_intelligence: AiTradeIntelligenceSection,
  key_features: TimelineSection,
  bill_of_lading: BolSection,
  trade_statistics: TradeDataSection,
  happy_clients: HappyClients,
  testimonials: TestimonialsSection,
  countries: CountriesSection,
  faq: FaqSection,
};

// the order the page had before the CMS: used until an order is saved, or when the CMS database is down
const BUILT_IN_ORDER = [
  'hero',
  'search',
  'why_choose_us',
  'as_featured',
  'ai_intelligence',
  'key_features',
  'bill_of_lading',
  'trade_statistics',
  'happy_clients',
  'testimonials',
  'countries',
  'faq',
];

// the sections that read their text from the CMS, with the fields that need special handling:
// images = picture fields (become full addresses), rich = text-editor fields (become clean HTML).
// A section is added here when its component is connected to the CMS.
const FROM_CMS = {
  hero: { images: ['image'], rich: ['intro', 'aboutText'] },
  search: {},
  why_choose_us: { rich: ['paragraph1', 'paragraph2', 'cards.*.text'] },
  key_features: { images: ['image'], rich: ['steps.*.text'] },
  countries: { rich: ['paragraph'] },
  as_featured: { rich: ['paragraph'] },
  happy_clients: { rich: ['paragraph'] },
  testimonials: { rich: ['paragraph'] },
  faq: { images: ['image'], rich: ['paragraph'] },
  bill_of_lading: { rich: ['paragraph', 'cards.*.text'] },
  trade_statistics: { images: ['image'], rich: ['paragraph', 'benefits.*.description'] },
};

// extra preparation of a section's content on the server, after it is read
const PREPARE = {
  // the numbers strip comes from CMS -> Shared Content
  hero: async (content, locale) => ({
    ...(content ?? {}),
    stats: (await getShared('numbers', {}, locale))?.stats,
  }),
  // the example searches come from CMS -> Shared Content
  search: async (content, locale) => {
    const [ai, live] = await Promise.all([
      getShared('ai_search', {}, locale),
      getShared('live_search', {}, locale),
    ]);
    return {
      ...(content ?? {}),
      aiExamples: ai?.aiExamples,
      aiSuggestions: ai?.aiSuggestions,
      liveExamples: live?.liveExamples,
    };
  },
  // the FAQ section also gets its questions from CMS -> FAQs (Home group)
  faq: async (content, locale) => ({ ...(content ?? {}), faqs: await getFaqs('home', locale) }),
  // the As Featured rows get their logos from CMS -> As Featured
  as_featured: async (content, locale) => ({
    ...(content ?? {}),
    items: await getHomeFeatured(locale),
  }),
  // the Happy Clients wall gets its clients from CMS -> Happy Clients
  happy_clients: async (content, locale) => ({
    ...(content ?? {}),
    clients: await getHomeClients(locale),
  }),
  // the Testimonials slider gets its cards from the clients marked "Show as a testimonial"
  testimonials: async (content, locale) => ({
    ...(content ?? {}),
    items: await getTestimonials(locale),
  }),
  // each country card gets its flag picture, made on the server from the country code
  countries: (content) =>
    content && Array.isArray(content.items)
      ? {
          ...content,
          items: content.items.map((it) => ({ ...it, flagSvg: flagSvg(it.code, it.name) })),
        }
      : content,
};

const LOCKED = ['hero']; // always first, never hidden

async function resolveOrder() {
  let saved = null;
  try {
    saved = await getPageLayout('home');
  } catch (error) {
    console.error('CMS layout read failed:', error.message); // the page still opens in its built-in order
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

// the CMS text of one section, or null (the section then shows its built-in text)
async function readSection(key, fields = {}, locale = 'en') {
  try {
    return await getSectionContent('home', key, locale, fields);
  } catch (error) {
    console.error('CMS section read failed:', error.message);
    return null;
  }
}

// `locale` is en, es or pt: the text comes in that language (English where a section has no translation yet)
export default async function Home({ locale = 'en' }) {
  const order = await resolveOrder();
  const contents = await Promise.all(
    order.map(async ({ key }) => {
      if (!FROM_CMS[key]) return null;
      const content = await readSection(key, FROM_CMS[key], locale);
      return PREPARE[key] ? PREPARE[key](content, locale) : content;
    }),
  );

  return (
    <>
      {order.map(({ key }, i) => {
        const Section = SECTIONS[key];
        // a connected section gets its CMS text as `content` (null = it shows its built-in text)
        const props = FROM_CMS[key] ? { content: contents[i] } : {};
        return <Section key={key} locale={locale} {...props} />;
      })}
      <BlogSection /> {/* the blog is not part of the CMS, so it always stays last */}
    </>
  );
}
