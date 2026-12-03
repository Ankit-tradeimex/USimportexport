import LegalPage from '@/pages/LegalPage';
import { legalMetadata } from '@/lib/legal';
import { cmsMetadata } from '@/lib/cms/metadata';

export async function generateMetadata() {
  return cmsMetadata('/terms-of-use', {
    title: 'Terms of Use | USImportdata',
    description: 'Your old description here.',
  });
}

export default function Page() {
  return <LegalPage slug="terms-of-use" />;
}
