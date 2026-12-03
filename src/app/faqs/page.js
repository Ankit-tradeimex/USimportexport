import Home from '@/views/Home';
import { cmsMetadata } from '@/lib/cms/metadata';

export async function generateMetadata() {
  return cmsMetadata('/faqs');
}

import FaqPage from '@/views/FaqPage';

const Page = () => {
  return <FaqPage />;
};

export default Page;
