import sanitizeHtml from 'sanitize-html';

/*
  Text written in the CMS text editor arrives as HTML. It was cleaned when it was saved,
  and it is cleaned again here (never trust what is in a database).
  The rules are the same as in the CMS.
*/
// your own site's address, so that a full link to one of your own pages counts as internal
const SITE_ORIGIN = (process.env.SITE_URL ?? 'https://usimportdata.com')
  .replace(/\/$/, '')
  .toLowerCase();

const BLOCK_START = /^\s*<(p|h[1-4]|ul|ol|blockquote|table|hr)[\s>/]/i;
const escapeHtml = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function cleanHtml(html) {
  return sanitizeHtml(html, {
    allowedTags: [
      'p',
      'br',
      'h1',
      'h2',
      'h3',
      'h4',
      'strong',
      'em',
      'u',
      's',
      'ul',
      'ol',
      'li',
      'blockquote',
      'a',
      'hr',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
      'colgroup',
      'col',
      'span',
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      th: ['colspan', 'rowspan', 'colwidth'],
      td: ['colspan', 'rowspan', 'colwidth'],
      p: ['style'],
      h1: ['style'],
      h2: ['style'],
      h3: ['style'],
      h4: ['style'],
      span: ['class'],
    },
    allowedClasses: { span: ['fs-sm', 'fs-lg', 'fs-xl'] },
    allowedStyles: { '*': { 'text-align': [/^(left|center|right|justify)$/] } },
    allowedSchemes: ['https', 'mailto', 'tel'],
    allowProtocolRelative: false,
    transformTags: {
      a: (tag, attribs) => {
        const href = attribs.href ?? '';
        // links to other websites open in a new tab; your own pages, mailto: and tel: links open in the same tab
        const external = /^https:\/\//i.test(href) && !href.toLowerCase().startsWith(SITE_ORIGIN);
        const next = { ...attribs, rel: 'noopener noreferrer' };
        if (external) next.target = '_blank';
        else delete next.target;
        return { tagName: tag, attribs: next };
      },
    },
  }).trim();
}

// text from the CMS (or old plain text) -> safe HTML. '' when there is nothing.
export function toHtml(value) {
  const text = typeof value === 'string' ? value : '';
  if (text.trim() === '') return '';
  if (BLOCK_START.test(text)) return cleanHtml(text);
  return text
    .split(/\n{2,}/)
    .map((part) => `<p>${escapeHtml(part.trim())}</p>`)
    .join('');
}
