import { fontProviders } from 'astro/config';

// WHY: the woff2 files are the google/fonts variable TTFs cut to wght 400-900 (cutting at 700 rounds the advances at
// 500-600 and rewraps headings) and to Latin-1, Polish, Czech, Slovak and Hungarian letters, punctuation, ₂ € ™ and
// arrows; any other character, and ₂ in Onest (which has no such glyph), renders in a system font.
/** @returns {NonNullable<import('astro').AstroUserConfig['fonts']>[number]} */
const selfHosted = (name, cssVariable) => ({
  name,
  cssVariable,
  provider: fontProviders.local(),
  display: 'swap',
  // WHY: Astro writes metric-matched local() fallbacks only when the last one is a generic family, and only
  // "system-ui" includes Roboto, which Android has instead of Arial.
  fallbacks: ['system-ui'],
  options: { variants: [{ src: [`./src/assets/fonts/${name}.woff2`], weight: '400 700', style: 'normal' }] },
});

export const fonts = [selfHosted('Unbounded', '--font-unbounded'), selfHosted('Onest', '--font-onest')];
