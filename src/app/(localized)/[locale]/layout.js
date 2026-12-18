import '../../globals.css';
import RootFrame from '@/components/common/RootFrame';
import { defaultMetadata } from '@/lib/cms/metadata';
import { LOCALES, isLocale } from '@/lib/i18n';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

// A first part of the address that is not a language (for example /some-page) is not a translated page.
// The layout then shows the English frame, and the page decides what to show (Coming soon or a 404).
const languageOf = (locale) => (isLocale(locale) ? locale : 'en');

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return defaultMetadata(languageOf(locale));
}

export default async function LocalizedLayout({ children, params }) {
  const { locale } = await params;
  return <RootFrame locale={languageOf(locale)}>{children}</RootFrame>;
}
