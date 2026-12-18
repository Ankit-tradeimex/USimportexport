import '../globals.css';
import RootFrame from '@/components/common/RootFrame';
import { defaultMetadata } from '@/lib/cms/metadata';

// the pages that stay English: blogs, data, company, directories
export async function generateMetadata() {
  return defaultMetadata('en');
}

export default function EnglishLayout({ children }) {
  return <RootFrame locale="en">{children}</RootFrame>;
}
