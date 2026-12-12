import { getSectionContent } from './pages';

/*
  Content that is the SAME on every page that shows it: CMS -> Shared Content.
    getShared('numbers')                                 the numbers strip
    getShared('ai_search')                               AI search examples and suggestion buttons
    getShared('live_search')                             the live search "Try" examples
    getShared('ai_intelligence', { rich: ['paragraph'] })   the AI Trade Intelligence section
  Returns the saved content, or null when the CMS has nothing published or cannot be read.
  The component then shows its built-in text.
*/
const LOCALE = 'en'; // becomes dynamic when the /es and /pt routes exist

export async function getShared(sectionKey, options = {}) {
  try {
    return await getSectionContent('shared', sectionKey, LOCALE, options);
  } catch (error) {
    console.error(`CMS shared content read failed (${sectionKey}):`, error.message);
    return null;
  }
}
