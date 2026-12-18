import { getSectionContent } from './pages';

/*
  Content that is the SAME on every page that shows it: CMS -> Shared Content.
    getShared('numbers')                                 the numbers strip
    getShared('ai_search')                               AI search examples and suggestion buttons
    getShared('live_search')                             the live search "Try" examples
    getShared('ai_intelligence', { rich: ['paragraph'] })   the AI Trade Intelligence section
  A third value sets the language: getShared('numbers', {}, 'es'). A language with no text of its own shows the English text.
  Returns the saved content, or null when the CMS has nothing published or cannot be read.
  The component then shows its built-in text.
*/

export async function getShared(sectionKey, options = {}, locale = 'en') {
  try {
    return await getSectionContent('shared', sectionKey, locale, options);
  } catch (error) {
    console.error(`CMS shared content read failed (${sectionKey}):`, error.message);
    return null;
  }
}
