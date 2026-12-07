import * as flagSet from 'country-flag-icons/string/3x2';

/*
  The flag of a country as an SVG picture (a piece of HTML), from its two-letter code, e.g. 'CN'.
  It runs on the server, so the ~250 flags never reach the visitor's browser: only the ones shown are sent.
  Returns '' when there is no flag for the code (the card then shows a globe instead).
*/
const flags = flagSet.default && typeof flagSet.default === 'object' ? flagSet.default : flagSet;

export function flagSvg(code, name = '') {
  const svg = typeof code === 'string' ? flags[code.toUpperCase()] : null;
  if (typeof svg !== 'string' || !svg.startsWith('<svg')) return '';
  const label = String(name).replace(/["<>&]/g, '');
  // fill the round frame and keep the picture centred, as the built-in flags do
  return svg.replace(
    '<svg ',
    `<svg preserveAspectRatio="xMidYMid slice" class="h-full w-full" role="img" aria-label="${label}" `,
  );
}
