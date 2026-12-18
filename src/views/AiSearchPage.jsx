import AiSearchAudience from '@/components/ai-search/AiSearchAudience';
import AiSearchDemoStrip from '@/components/ai-search/AiSearchDemoStrip';
import AiSearchExamples from '@/components/ai-search/AiSearchExamples';
import AiSearchHero from '@/components/ai-search/AiSearchHero';
import AiSearchLanguages from '@/components/ai-search/AiSearchLanguages';
import AiUnderstandsSection from '@/components/ai-search/AiUnderstandsSection';
import AiVsManualSection from '@/components/ai-search/AiVsManualSection';
import SearchLiveDataCta from '@/components/ai-search/SearchLiveDataCta';
import AiSearchBar from '@/components/common/AiSearchBar';
import FaqSection from '@/components/common/FaqSection';
import AiTradeIntelligenceSection from '@/components/common/AiTradeIntelligenceSection';
import { AI_SEARCH_FAQS } from '@/data/faqData';
import { getPageLayout, getSectionContent } from '@/lib/cms/pages';

// the search bar and the page anchor the hero button jumps to
function Search({ locale }) {
  return (
    <section id="ai-search" className="py-10">
      <AiSearchBar locale={locale} />
    </section>
  );
}

// the questions of this page are written in the CMS; the built-in ones show until it has its own
function Faq({ content }) {
  return (
    <FaqSection
      content={content}
      faqs={AI_SEARCH_FAQS}
      subtitle="Everything you need to know about AI Search. Can't find your answer? Our team is happy to help."
      id="ai-search-faq"
      schema
    />
  );
}

// CMS section key -> the component that shows it
const SECTIONS = {
  hero: AiSearchHero,
  search: Search,
  manual_cta: SearchLiveDataCta,
  ai_intelligence: AiTradeIntelligenceSection,
  demo: AiSearchDemoStrip,
  languages: AiSearchLanguages,
  examples: AiSearchExamples,
  understands: AiUnderstandsSection,
  ai_vs_manual: AiVsManualSection,
  audience: AiSearchAudience,
  faq: Faq,
};

// the order the page had before the CMS: used until an order is saved, or when the CMS database is down
const BUILT_IN_ORDER = [
  'hero',
  'search',
  'manual_cta',
  'ai_intelligence',
  'demo',
  'languages',
  'examples',
  'understands',
  'ai_vs_manual',
  'audience',
  'faq',
];

// the sections that read their text from the CMS (rich = text-editor fields, they become clean HTML).
// search and ai_intelligence are not here: they read Shared Content themselves.
const FROM_CMS = {
  hero: { rich: ['text'] },
  manual_cta: { rich: ['text'] },
  demo: { rich: ['text'] },
  languages: { rich: ['text'] },
  examples: { rich: ['text'] },
  understands: { rich: ['text'] },
  ai_vs_manual: { rich: ['text'] },
  audience: { rich: ['text'] },
  faq: { images: ['image'], rich: ['paragraph', 'faqs.*.answer'] },
};

// extra preparation of a section's content on the server, after it is read
const PREPARE = {
  // the questions written in the CMS become the list the FAQ section shows
  faq: (content) => {
    if (!content) return content;
    const faqs = (Array.isArray(content.faqs) ? content.faqs : [])
      .map((f) => ({ q: String(f?.question ?? '').trim(), a: f?.answer ?? '', html: true }))
      .filter((f) => f.q && f.a);
    const { faqs: _written, ...rest } = content;
    return faqs.length ? { ...rest, faqs } : rest; // no questions written: the built-in ones show
  },
};

const LOCKED = ['hero']; // always first, never hidden

async function resolveOrder() {
  let saved = null;
  try {
    saved = await getPageLayout('ai-search');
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
async function readSection(key, fields, locale) {
  try {
    return await getSectionContent('ai-search', key, locale, fields);
  } catch (error) {
    console.error('CMS section read failed:', error.message);
    return null;
  }
}

// a failed extra step must not break the page: the section then shows its built-in text
async function prepare(key, content) {
  if (!PREPARE[key]) return content;
  try {
    return await PREPARE[key](content);
  } catch (error) {
    console.error('CMS section prepare failed:', error.message);
    return content;
  }
}

// `locale` is en, es or pt: the text comes in that language (English where a section has no translation yet)
export default async function AiSearchPage({ locale = 'en' }) {
  const order = await resolveOrder();
  const contents = await Promise.all(
    order.map(async ({ key }) => {
      if (!FROM_CMS[key]) return null;
      return prepare(key, await readSection(key, FROM_CMS[key], locale));
    }),
  );

  return (
    <main>
      {order.map(({ key }, i) => {
        const Section = SECTIONS[key];
        // a connected section gets its CMS text as `content` (null = it shows its built-in text)
        const props = FROM_CMS[key] ? { content: contents[i] } : {};
        return <Section key={key} locale={locale} {...props} />;
      })}
    </main>
  );
}
