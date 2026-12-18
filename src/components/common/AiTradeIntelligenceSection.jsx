import { getShared } from '@/lib/cms/shared';
import AiTradeIntelligenceSectionView from './AiTradeIntelligenceSectionView';

// The AI Trade Intelligence section. Use <AiTradeIntelligenceSection /> on any page: its text comes from
// CMS -> Shared Content -> AI Trade Intelligence, so it is the same everywhere.
export default async function AiTradeIntelligenceSection({ locale = 'en' }) {
  const content = await getShared('ai_intelligence', { rich: ['paragraph'] }, locale);
  return <AiTradeIntelligenceSectionView content={content} />;
}
