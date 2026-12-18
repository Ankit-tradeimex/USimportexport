import LiveDataHero from '@/components/search-live-data/LiveDataHero';
import SearchSection from '@/components/common/SearchSection';
import AiSearchCta from '@/components/search-live-data/AiSearchCta';
import LiveSearchBenefits from '@/components/search-live-data/LiveSearchBenefits';
import {
  HsIntroSection,
  NavigateSection,
  OneStopSection,
  WhySection,
} from './LiveDataInfoSections';
import { getPageLayout, getSectionContent } from '@/lib/cms/pages';

// the search form and the page anchor the hero button jumps to
function Search({ locale }) {
  return (
    <div id="search" className="py-10">
      <SearchSection locale={locale} />
    </div>
  );
}

// CMS section key -> the component that shows it
const SECTIONS = {
  hero: LiveDataHero,
  search: Search,
  ai_cta: AiSearchCta,
  benefits: LiveSearchBenefits,
  hs: HsIntroSection,
  navigate: NavigateSection,
  why: WhySection,
  one_stop: OneStopSection,
};

// the order the page had before the CMS: used until an order is saved, or when the CMS database is down
const BUILT_IN_ORDER = [
  'hero',
  'search',
  'ai_cta',
  'benefits',
  'hs',
  'navigate',
  'why',
  'one_stop',
];

// the sections that read their text from the CMS (rich = text-editor fields, they become clean HTML).
// search is not here: it reads Shared Content itself.
const FROM_CMS = {
  hero: { rich: ['text'] },
  ai_cta: { rich: ['text'] },
  benefits: { rich: ['text', 'benefits.*.description'] },
  hs: { rich: ['text'] },
  navigate: { rich: ['text'] },
  why: { rich: ['text'] },
  one_stop: { rich: ['text'] },
};

const PREPARE = {}; // nothing extra is needed on this page

const LOCKED = ['hero']; // always first, never hidden

async function resolveOrder() {
  let saved = null;
  try {
    saved = await getPageLayout('search-live-data');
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
    return await getSectionContent('search-live-data', key, locale, fields);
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
export default async function LiveSearchPage({ locale = 'en' }) {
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
