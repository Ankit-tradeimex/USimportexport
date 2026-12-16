import { Suspense } from 'react';
import TradeDataPage from '@/views/TradeDataPage';
import { TRADE_DATA } from '@/data/tradeData';
import { cmsMetadata } from '@/lib/cms/metadata';

// title, description and canonical come from the CMS SEO tab; the data file is the fallback
export async function generateMetadata() {
  const d = TRADE_DATA.export;
  return cmsMetadata(d.path, { title: d.meta.title, description: d.meta.description });
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <TradeDataPage type="export" />
    </Suspense>
  );
}
