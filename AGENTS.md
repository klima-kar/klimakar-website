# Klima-Kar website

Static Astro site and two one-page brand sites (`sites/`). This repo is public.

- `npm run check` must pass before a PR (`platform test` runs it in a container; `platform test check:types` or
  `platform test build:all check:content` runs only the scripts you name). It holds the owner's rules
  for copy, prices, brands, entries and layout: fix the page, not the rule.
- Copy is Polish, informal "Ty". Never invent facts, numbers or claims: use what the site already says, or ask.
- Look at every photo before publishing it: leave out any with a number plate, VIN, face or customer data.
- Production is deployed only by the owner. Never write to `/mnt/klimakar/` (the live hosting).
