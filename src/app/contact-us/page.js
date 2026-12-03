import ContactPage from '@/views/ContactPage';
import { cmsMetadata } from '@/lib/cms/metadata';

export async function generateMetadata() {
  return cmsMetadata('/contact-us', {
    title: 'Contact Us | USImportdata',
    description: 'Your old description here.',
  });
}

export default function Page() {
  return <ContactPage />;
}
