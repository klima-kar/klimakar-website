# Klima-Kar website: notes for agents

Static Astro 7 site in the **Szron** design, plus two one-page brand sites in `sites/`
(webasto.wroclaw.pl, eberspaecher.wroclaw.pl; see README › Brand sites). `README.md` covers the stack, structure and deploy;
`design/szron/BRAND.md` is the brand book. Read it before changing a page.

## Content

- Since 2026-10-15 this site is live at <https://klima-kar.wroclaw.pl/>, so the repo is the source
  of truth for content; the old sites' code is only in the history of `klima-kar/klimakar-private`
  (`git show b4e0151:archive/produkcja-2026-10-14.tar.gz`). The rules below override it.
- All copy is Polish, informal "Ty" in marketing text. Never invent copy, numbers or facts.
  Subpages keep their existing text, data and prices exactly; only markup changes.
- Fixed facts:
  - Klima-Kar started in **1999**. 1989 is only "Początki w chłodnictwie", never the founding year.
    2008 is "Rozbudowa serwisu"; the Webasto and Eberspächer authorisation is its own year, 2009.
  - Always "Ogrzewanie postojowe", never "Ogrzewacze postojowe".
  - Repairs replace parts with new ones first; regeneration is only the fallback ("Skuteczne naprawy").
    AC components are replaced, never repaired; only compressors and hoses are repaired.
  - R744/CO₂ and EV service is the differentiator. Cabin filters are in stock, fitted on the spot.
  - Only full on-site service with the workshop's own parts; no customer-supplied parts.
  - Address: "ul. Grota-Roweckiego 129" with the hyphen, "w dzielnicy Krzyki", no car park claim.
  - Refrigerants: R134a, R1234yf, R744 and "zamiennik R12". R12 itself is never offered as a service;
    only the R12 → R134a retrofit. R744 service has no UV dye.
  - Warranty: 24 months on every service and part ("24 miesiące gwarancji na wykonane usługi").
  - The homepage About names only the Webasto and Eberspächer authorisations.
- Company tagline: "Komfortowy klimat w zasięgu ręki" (under the homepage h1).
- No unprovable comparisons ("jeden z nielicznych w Polsce") and no absolute promises
  ("bezawaryjnie", "niezawodne", reply "w ciągu 1 dnia"). Name the equipment and experience instead.
- Disinfection: describe how it is done, not what it is for.
  - Ultrasound only mists the liquid, it doesn't remove fungus: "metodą ultradźwiękową", never
    "dezynfekcja ultradźwiękowa" or "ultradźwiękami".
  - TUNAP: a spray lance on workshop compressed air, straight onto the evaporator; never "pod wysokim ciśnieniem".
  - Ozonowanie is only an add-on, not promoted: one `kk-fineprint` line on /dezynfekcja/, nothing else.
- Webasto Telestart T91 and ThermoCall are retired: listed last, greyed, chip "Produkt wycofany"
  (ProductCard `retired`). Heater model cards of one type share the same "Label: value" rows and
  carry the chip "Przykładowy model".
- "Ceny aktualne na dzień …" (on /cennik and the EasyStart Web subscription) always shows today's
  date, set in the browser by `Today.astro`. The site's prices are the ones in force, so when prices
  change, update /cennik first. "Ceny brutto", never "ceny orientacyjne". Fuel costs in litres only.
- No emoji and no exclamation marks in new copy. Motifs: car, AC and heating only.
- Prices on /cennik are copied exactly. Never round or rephrase them.
- Don't use one brand's photos on another brand's page (`webastoauto.jpg` is Webasto's). "Nasze
  realizacje" shows workshop photos only (no press photos, no YouTube film).
- /galeria/ is off: the source is `src/pages/_galeria.astro`; restoring it also needs the footer link
  and the `/galeria/` redirect in `public/.htaccess`. The homepage "Nasze realizacje" section is off
  too (owner, 2026-12-08); both come back with new workshop photos (restore from git history).
- /rodo/ describes the cookies, Consent Mode and the Maps embed: update it when `ConsentHead.astro` changes.

## Design and code

- Colours, radii, shadows and component classes come only from `src/styles/szron.css`
  (`kk-` classes, `--` tokens). No Tailwind, no dark mode, no other hues (the open-status dot is
  brand blue, not green); `#1C5EA6` leads.
- Build pages from the components in `src/components/`. Subpages are always
  Header › PageHero › content › CTABanner › Footer (see BRAND.md › Subpages).
- `src/styles/szron.css` is the only Szron stylesheet (the original design copy is in git history);
  explain a change in the commit and PR.
- Durable owner decisions belong in this file; open tasks go to GitHub Issues, history to git.
  The code in `src/` and `sites/` wins over `design/szron/BRAND.md`.
- Linked ServiceCards/PartnerCards end in "Dowiedz się więcej →". No horizontal scroll on mobile.
  Phone numbers always stay visible. On pages with the ContactSection, "Umów wizytę"/"Kontakt"
  buttons scroll to `#kontakt`. The cookie banner's "Odrzuć" and "Akceptuj" stay equal in size.
- Icons: `lucide-astro`, 24px, stroke 1.8. Interactive bits are small vanilla `<script>`s.
- Gradient text (`kk-grad`) clips to its box; the class pads for descenders. Keep that.

## Checks before committing

- `npm run build` passes (17 pages, incl. /panel/; /galeria/ is switched off); after changes to `sites/`, `src/data/` or shared components,
  `npm run build:all` too. The PR checks (`.github/workflows/platform.yml`) run `npm run check:types` (astro check),
  `npm run build:all` and `npm run check:links`; run them locally (in the container) before opening a PR.
- Skill `verify` (`.agents/skills/verify/`) maps each kind of change to its check and the page flows to look at; before adding or editing a check or test, load skill `writing-tests`.
- Look at changed pages at 1440px and 390px (and ~1024/1366 for anything in grids or bars).
  No text may overflow its column; long Polish words in display headings may need a soft
  hyphen (`{"Bezpieczeń\u00ADstwo"}`; a JS expression, since quoted attributes don't unescape).
- No `/_blob/`, Barlow, `data-theme` or `kk-theme`; no "rok założenia" with 1989.
- Google Ads texts are copied from the site (`private/ads/campaigns.yaml`, workflow in
  `private/ads/README.md`). After changing copy, prices, address, hours, phone numbers or page URLs,
  run `npm run check:ads`, update the affected ad texts and open or update an Issue in
  `klima-kar/klimakar-private` for the Ads change. Never change anything in Google Ads itself without the user's yes.

- Guards (step `klima-kar/platform-ci/actions/guards@main` in `platform.yml`, enforced on every PR):
  - Comments: only tool directives, licence headers, `TODO(#N)`, `WHY: <non-obvious external reason>`
    (`// WHY:`, `/* WHY: */`, `<!-- WHY: -->`) and JSDoc on exports, in CSS, PHP, YAML and shell too.
    Everything else goes into names, types and tests. No baseline.
  - Docs: every `.md` <= 15 000 B, no baseline: split or trim. Plans, reports and work status go to
    GitHub Issues, never to `SPEC.md`, `TODO.md`, `*_REPORT.md` and the like; ordinary commits don't add
    prose to existing `.md`.
  - `AGENTS.md` <= 10 000 B; a PR touching gate files (workflows, check config) gets a notice.
  - Run them locally before the PR (the scripts live in `platform-ci`, never copied here):
    ```
    git clone -q https://github.com/klima-kar/platform-ci ~/.cache/platform-ci 2>/dev/null || git -C ~/.cache/platform-ci pull -q --ff-only
    ~/.cache/platform-ci/actions/guards/guards . --base origin/main
    ```

## Brand sites

- Old sources: see Content (history of `klima-kar/klimakar-private`). `/mnt/klimakar/` is the live production
  hosting now; never modify it unless the user asks for an upload.
- Same rules as the main site: Szron classes only, copy from the old sites or the main site.
  Per-brand content goes in `sites/<name>/brand.ts`; anything shared with the main site in `src/data/`.
- Each brand page shows only its own brand's photos and products. No links to the other brand, DEFA
  or air conditioning anywhere (owner, 2026-10-13); the footer links only to the main site.

## Git and deploy

- This repo is public. Ads (campaigns, budgets) live in the private repo `klima-kar/klimakar-private`,
  cloned into `private/` (gitignored); its open tasks are its Issues. Commit and push changes there
  separately. Never copy them back here.
- Pushing to `main` deploys the preview to http://demo.klima-kar.pl/, brand sites under `/strony/<name>/` (GitHub Pages, built with
  `PUBLIC_NOINDEX=true` so every page has `noindex`; PHP and the
  contact form don't run there).
- Production is https://klima-kar.wroclaw.pl/ on OVH and serves this site since 2026-10-15
  (brand sites too). Changes are uploaded by infra `deploy` from the CI artifact `site-build`
  (`production-build.yml`), only when the user asks; nothing is deleted on the server,
  see README › Deployment.
- The notice and extra days off are the owner's, edited in /panel/ and stored only in `www/status.json`
  on the server (README › Panel). Never put a `status.json` in the build or upload one; never commit
  `prywatne/` (the panel password).
