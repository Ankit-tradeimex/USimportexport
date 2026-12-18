import { getShared } from '@/lib/cms/shared';
import SearchSectionView from './SearchSectionView';

// The live data search form. Use <SearchSection /> on any page: the "Try" examples come from
// CMS -> Shared Content -> Live search.
export default async function SearchSection({ locale = 'en' }) {
  const content = await getShared('live_search', {}, locale);
  return <SearchSectionView examples={content?.liveExamples} />;
}
