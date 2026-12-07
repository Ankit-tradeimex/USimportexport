/*
  Shows text written in the CMS text editor (paragraphs, links, lists, tables).
  `html` must already be clean: lib/cms/richtext.js does that when the section is read.
  Put the text size and colour on `className`; the formatting inside comes from `.rich` in globals.css.
*/
export default function RichText({ html, className = '' }) {
  if (!html) return null;
  return <div className={`rich ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
