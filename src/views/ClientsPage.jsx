import ClientNetworkSection from '@/components/clients/ClientNetworkSection';
import ClientsHero from '@/components/clients/ClientsHero';
import ExpertiseSection from '@/components/clients/ExpertiseSection';
import QualitySection from '@/components/clients/QualitySection';
import SupportsSection from '@/components/clients/SuppportsSection';
import { getAllClients } from '@/lib/cms/clients';
import { getPageLayout, getSectionContent } from '@/lib/cms/pages';
import { getShared } from '@/lib/cms/shared';

// CMS section key -> the component that shows it
const SECTIONS = {
  hero: ClientsHero,
  expertise: ExpertiseSection,
  network: ClientNetworkSection,
  supports: SupportsSection,
  quality: QualitySection,
};

// the order the page had before the CMS: used until an order is saved, or when the CMS database is down
const BUILT_IN_ORDER = ['hero', 'expertise', 'network', 'supports', 'quality'];

// the sections that read their text from the CMS, with their text-editor fields (they become clean HTML)
const FROM_CMS = {
  hero: { rich: ['text'] },
  expertise: {},
  network: { rich: ['text'] },
  supports: { rich: ['items.*.text'] },
  quality: { rich: ['intro', 'closing'] },
};

const LOCKED = ['hero']; // always first, never hidden

// the clients of CMS -> Happy Clients and the clients number of CMS -> Shared Content -> Numbers strip
async function withClients(content, locale) {
  const [clients, numbers] = await Promise.all([
    getAllClients(locale),
    getShared('numbers', {}, locale),
  ]);
  return { ...(content ?? {}), clients, stat: numbers?.stats?.[1] };
}

// extra preparation of a section's content on the server, after it is read
const PREPARE = {
  hero: withClients,
  network: withClients,
};

async function resolveOrder() {
  let saved = null;
  try {
    saved = await getPageLayout('clients');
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
    return await getSectionContent('clients', key, locale, fields);
  } catch (error) {
    console.error('CMS section read failed:', error.message);
    return null;
  }
}

// a failed extra read must not break the page: the section then shows its built-in text
async function prepare(key, content, locale) {
  if (!PREPARE[key]) return content;
  try {
    return await PREPARE[key](content, locale);
  } catch (error) {
    console.error('CMS clients read failed:', error.message);
    return content;
  }
}

// `locale` is en, es or pt: the text comes in that language (English where a section has no translation yet)
export default async function ClientsPage({ locale = 'en' }) {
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
