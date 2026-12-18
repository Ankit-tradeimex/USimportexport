import AboutHero from '@/components/about/AboutHero';
import OurStorySection from '@/components/about/OurStorySection';
import WhoWeAreSection from '@/components/about/WhoWeAreSection';
import WhyChooseSection from '@/components/about/WhyChooseSection';
import VisionSection from '@/components/about/VisionSection';
import CommitmentSection from '@/components/about/CommitmentSection';
import Stats from '@/components/common/Stats';
import { getPageLayout, getSectionContent } from '@/lib/cms/pages';
import { getShared } from '@/lib/cms/shared';

// CMS section key -> the component that shows it
// (numbers is the same strip as on the Home page, so it has no text of its own here)
const SECTIONS = {
  hero: AboutHero,
  our_story: OurStorySection,
  numbers: Stats,
  who_we_are: WhoWeAreSection,
  why_choose: WhyChooseSection,
  vision: VisionSection,
  commitment: CommitmentSection,
};

// the order the page had before the CMS: used until an order is saved, or when the CMS database is down
const BUILT_IN_ORDER = [
  'hero',
  'our_story',
  'numbers',
  'who_we_are',
  'why_choose',
  'vision',
  'commitment',
];

// the sections that read their text from the CMS, with their text-editor fields (they become clean HTML)
const FROM_CMS = {
  hero: { rich: ['text'] },
  our_story: { rich: ['chapters.*.text'] },
  who_we_are: { rich: ['intro', 'offerings.*.text'] },
  why_choose: { rich: ['intro', 'tabs.*.text'] },
  vision: { rich: ['situationText', 'visionText', 'pillars.*.text'] },
  commitment: { rich: ['text', 'pillars.*.text'] },
};

// extra preparation of a section's content on the server, after it is read
const PREPARE = {
  // the years box shows the first box of the numbers strip (CMS -> Shared Content)
  who_we_are: async (content, locale) => ({
    ...(content ?? {}),
    years: (await getShared('numbers', {}, locale))?.stats?.[0],
  }),
};

const LOCKED = ['hero']; // always first, never hidden

async function resolveOrder() {
  let saved = null;
  try {
    saved = await getPageLayout('about');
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
    return await getSectionContent('about', key, locale, fields);
  } catch (error) {
    console.error('CMS section read failed:', error.message);
    return null;
  }
}

// `locale` is en, es or pt: the text comes in that language (English where a section has no translation yet)
export default async function AboutPage({ locale = 'en' }) {
  const order = await resolveOrder();
  const contents = await Promise.all(
    order.map(async ({ key }) => {
      if (!FROM_CMS[key]) return null;
      const content = await readSection(key, FROM_CMS[key], locale);
      return PREPARE[key] ? PREPARE[key](content, locale) : content;
    }),
  );

  return (
    <main>
      {order.map(({ key }, i) => {
        const Section = SECTIONS[key];
        const props = FROM_CMS[key] ? { content: contents[i] } : {};
        return <Section key={key} locale={locale} {...props} />;
      })}
    </main>
  );
}
