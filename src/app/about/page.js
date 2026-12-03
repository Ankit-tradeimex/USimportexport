import { cmsMetadata } from '@/lib/cms/metadata';

import AboutPage from '@/views/AboutPage';
import React from 'react';
export async function generateMetadata() {
  return cmsMetadata('/about');
}

const Page = () => {
  return <AboutPage />;
};

export default Page;
