import LegalPage from '@/pages/LegalPage';

import { cmsMetadata } from '@/lib/cms/metadata';

export async function generateMetadata() {
  return cmsMetadata('/disclaimer', {
    title: 'Disclaimer | USImportdata',
    description: 'Your old description here.',
  });
}

export default function Page() {
  return <LegalPage slug="disclaimer" />;
}
