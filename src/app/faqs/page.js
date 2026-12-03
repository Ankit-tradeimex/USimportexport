import Home from '@/pages/Home';
import { cmsMetadata } from '@/lib/cms/metadata';

export async function generateMetadata() {
  return cmsMetadata('/faqs');
}

import FaqPage from '@/pages/FaqPage';

const Page = () => {
  return <FaqPage />;
};

export default Page;
