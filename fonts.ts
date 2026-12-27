import { fontProviders } from 'astro/config';

type Variants = [{ src: [string]; weight: string; style: 'normal' }];

// WHY: the woff2 files are the google/fonts variable TTFs cut to wght 400-900 (cutting at 700 rounds the advances at
// 500-600 and rewraps headings) and to Latin-1, Polish, Czech, Slovak and Hungarian letters, punctuation, ₂ € ™ and
// arrows; any other character, and ₂ in Onest (which has no such glyph), renders in a system font.
const selfHosted = (name: string, cssVariable: `--${string}`) => ({
  name,
  cssVariable,
  provider: fontProviders.local(),
  // WHY: Astro writes metric-matched local() fallbacks only when the last one is a generic family, and only
  // "system-ui" includes Roboto, which Android has instead of Arial.
  fallbacks: ['system-ui'],
  options: { variants: [{ src: [`./src/assets/fonts/${name}.woff2`], weight: '400 700', style: 'normal' }] as Variants },
});

export const fonts = [selfHosted('Unbounded', '--font-unbounded'), selfHosted('Onest', '--font-onest')];
