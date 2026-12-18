import { getShared } from '@/lib/cms/shared';
import AiSearchBarView from './AiSearchBarView';

// The AI search bar. Use <AiSearchBar /> on any page: the examples and suggestion buttons come from
// CMS -> Shared Content -> AI search.
export default async function AiSearchBar({ locale = 'en' }) {
  const content = await getShared('ai_search', {}, locale);
  return <AiSearchBarView examples={content?.aiExamples} suggestions={content?.aiSuggestions} />;
}
