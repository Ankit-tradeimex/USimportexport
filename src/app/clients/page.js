import ClientsPage from '@/views/ClientsPage';
import React from 'react';
import { cmsMetadata } from '@/lib/cms/metadata';

export async function generateMetadata() {
  return cmsMetadata('/clients', {
    title: 'Our Clients | USImportdata',
    description: 'Your old description here.',
  });
}
const page = () => {
  return <ClientsPage />;
};

export default page;
