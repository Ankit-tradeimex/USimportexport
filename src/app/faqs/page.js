import { Suspense } from 'react';
import FaqPage from '@/views/FaqPage';
import { cmsMetadata } from '@/lib/cms/metadata';

export async function generateMetadata() {
  return cmsMetadata('/faqs');
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <FaqPage />
    </Suspense>
  );
}
