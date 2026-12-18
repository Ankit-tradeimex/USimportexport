import ContactHero from '@/components/contact/ContactHero';
import ContactInfo from '@/components/contact/ContactInfo';
import ContactForm from '@/components/contact/ContactForm';
import ContactMap from '@/components/contact/ContactMap';
import { getPageLayout, getSectionContent } from '@/lib/cms/pages';
import { getSettings } from '@/lib/cms/settings';

// the details block: the contact cards on the left and the enquiry form on the right.
// (the form is not edited in the CMS yet)
function Details({ content, locale }) {
  return (
    <section className="px-4 pb-20 sm:pb-24">
      <div className="mx-auto grid w-full max-w-7xl items-start gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
        <ContactInfo content={content} />
        <ContactForm locale={locale} />
      </div>
    </section>
  );
}

// CMS section key -> the component that shows it
const SECTIONS = {
  hero: ContactHero,
  details: Details,
  map: ContactMap,
};

// the order the page had before the CMS: used until an order is saved, or when the CMS database is down
const BUILT_IN_ORDER = ['hero', 'details', 'map'];

// the sections that read their text from the CMS, with their text-editor fields (they become clean HTML)
const FROM_CMS = {
  hero: { rich: ['text'] },
  details: {},
  map: {},
};

const LOCKED = ['hero']; // always first, never hidden

// the emails, phones and address of CMS -> Site Settings (the same ones the whole site uses)
async function withContact(content, locale) {
  const settings = await getSettings(locale);
  const list = (value) => (Array.isArray(value) ? value.map(String).filter(Boolean) : []);
  return {
    ...(content ?? {}),
    contact: {
      emails: list(settings.emails),
      phones: list(settings.phones),
      address: settings.address ?? '',
    },
  };
}

// extra preparation of a section's content on the server, after it is read
const PREPARE = {
  hero: withContact,
  details: withContact,
};

async function resolveOrder() {
  let saved = null;
  try {
    saved = await getPageLayout('contact-us');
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
    return await getSectionContent('contact-us', key, locale, fields);
  } catch (error) {
    console.error('CMS section read failed:', error.message);
    return null;
  }
}

// a failed extra read must not break the page: the section then shows its built-in details
async function prepare(key, content, locale) {
  if (!PREPARE[key]) return content;
  try {
    return await PREPARE[key](content, locale);
  } catch (error) {
    console.error('CMS settings read failed:', error.message);
    return content;
  }
}

// `locale` is en, es or pt: the text comes in that language (English where a section has no translation yet)
export default async function ContactPage({ locale = 'en' }) {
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
