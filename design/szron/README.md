# Szron redesign — migration handoff

Status (2026-10-12): the **Szron** design and all its components are chosen, and the Astro site in `src/` has been migrated to it (see "Migration done" at the end).

- Design system (brand book, tokens, 27 components with live previews, assets): https://claude.ai/artifact/VN7mKsrvHdtzkwbfakVQet ("Klima-Kar Szron"). It is private to the owner.
- Design canvas: https://claude.ai/artifact/JFSeGxhcABBowJsRhuEBbu. Page "3 · Szron" holds the approved homepage (desktop + mobile). Page "4 · Nowe komponenty" holds the subpage component options.

Everything needed is in this folder, so the migration does not depend on the artifacts.

## Files here

| File | What |
|---|---|
| `BRAND.md` | The brand book (copy of the design system README): content rules, colour, surfaces, type, radii, spacing, imagery, motion, focus, icons, homepage order and **the page-by-page subpage composition**. Read it first. |
| `szron.css` | Single stylesheet to import: Google Fonts (Onest + Unbounded) + every token as a CSS variable + every `kk-` component class, mobile rules included. |
| `tokens.json` | Tokens with usage notes and contrast ratios. |
| `components/<Name>.html` | Reference markup for each of the 27 components, with image URLs already pointing at final site paths. Interactive ones include the preview's vanilla JS. |
| `components/<Name>.md` | Usage rules for each component: what the consumer provides, variants, do/don't. |
| `homepage.dc.html` | The approved homepage exactly as on the canvas (Claude Design format: `{{holes}}`, `<sc-if>`, `<sc-for>`, logic in `renderVals()` at the bottom). Source of truth for homepage markup **and copy**. |
| `blob-map.json` | Every `/_blob/<id>` (canvas and design system) → `{file, url, copy_from}`. `url` is the final site path. `copy_from` is set when the file must first be copied into `public/`. |
| `changes-after-migration-1.md`, `-2.md` | Owner changes after the migration that differ from the design files on purpose (2026-10-12 onwards). |
| `assets/` | Files not yet in `public/`: `lato-1.webp` (AI-generated summer photo), snowflakes, K marks, logo variants, partner logos (colour + white). The Eberspächer SVG here is the one the design uses. |

## Decisions (final)

1. **Homepage = Szron, verbatim.** Port `homepage.dc.html` into `src/pages/index.astro`. Do not carry over anything from the old homepage.
2. **Subpages keep their copy** (with the fact fixes) and are rebuilt from the design system; see `BRAND.md` › Subpages for which components each page uses. Do not imitate the old layouts.
3. **No dark mode.** Remove the toggle, the `kk-theme` script in `BaseLayout.astro`, the toggles in `Header.astro` and every `[data-theme='dark']` style.
4. **Fonts:** Onest (body) + Unbounded (display) replace Barlow / Barlow Condensed.
5. **Chosen subpage variants** (from canvas page 4): PageHero **A**, CTABanner **B**, PriceTable **C**, FeatureList **B**, ProductCard **A**, ContentSection **A**, FAQ **A**, StatGrid **B**, HistoryTimeline **A**, VideoFeature **B**. Only these are in the design system and `szron.css`.
6. **Facts:**
   - Klima-Kar started in **1999**. 1989 is "Początki w chłodnictwie", never the founding year.
   - Always **"Ogrzewanie postojowe"**.
   - Repairs mean a new part first, regeneration only as a fallback ("Skuteczne naprawy").
   - R744/CO₂ and EV service is a differentiator.
   - Cabin filters are in stock and fitted on the spot.
   - In the price list the group "Naprawy i regeneracja" is shown as "Naprawy". Its rows and prices are unchanged.

## Migration steps

### 1. Foundation
- `cp design/szron/szron.css src/styles/szron.css` and import it in `BaseLayout.astro`. Swap the Barlow `<link>` for Onest + Unbounded (preconnect + `<link>`; the `@import` at the top of `szron.css` can then go).
- Remove the old `@theme` palette, the semantic tokens and the dark-mode CSS in `global.css` once no page uses them. Tailwind may stay for utilities, but colours, radii and shadows come only from the Szron `--` tokens.
- `BaseLayout`:
  - Wrap the body content in `<div class="kk-root kk-dots">`.
  - Add the two ambient glows at the top: the two `kk-drift` divs right after `.kk-root` in `homepage.dc.html`.
  - Delete the theme script.
- Assets: `mkdir -p public/images/brand && cp design/szron/assets/*.svg public/images/brand/ && cp design/szron/assets/lato-1.webp public/images/`. After that, every `url` in `blob-map.json` resolves.

### 2. Components
Build one Astro component per design-system component, from `components/<Name>.html` + `.md`. Use props for content and slots for free markup. Icons come from `lucide-astro` at stroke 1.8.

| Astro component | From | Replaces |
|---|---|---|
| `Header.astro` (+ mobile menu script) | Header | Header.astro (drop dark toggle) |
| `Footer.astro` | Footer | Footer.astro |
| `Button`, `Badge`, `Chip`, `IconTile`, `SectionHeader` | same names | ad-hoc Tailwind |
| `PageHero.astro` (breadcrumbs built in) | PageHero (A) | PageHero.astro + Breadcrumb.astro |
| `Seasons.astro` (SeasonModule + MonthBanner, client script) | SeasonModule, MonthBanner | — |
| `LogoStrip`, `PhotoPanel`, `PartnerCard`, `ServiceCard` (variant prop: standard/brand/spotlight/image) | same | PartnerCard.astro, ServiceCard.astro |
| `GalleryGrid`, `YearTimeline` (homepage), `HistoryTimeline` (o-firmie) | Gallery, YearTimeline, HistoryTimeline (A) | Timeline.astro |
| `ContactSection.astro` + `ContactForm.astro` | ContactPanel | restyle; keep field names + `contact.php` |
| `CTABanner.astro` | CTABanner (B) | CTABanner.astro |
| `PriceTable.astro` (`PriceCards` + `PriceGroup`) | PriceTable (C) | PriceTable.astro |
| `FeatureList`, `ProductCard`, `ContentSection`, `FAQ`, `StatGrid`, `VideoFeature` | same | StatCard.astro + inline page markup |

### 3. Homepage
Port `homepage.dc.html` top to bottom: Header › Hero › Seasons + MonthBanner › LogoStrip › Services PhotoPanel › Heating PhotoPanel › Gallery › About (YearTimeline) › Contact › Footer.

Dynamic parts become vanilla scripts:
- **Month and season:** `renderVals` › `M` (12 rows) sets the month text, CTA, bar segments, `is-now` and the "Teraz" chip on the client (not at build time).
- **Year timeline:** 4.5s cycle; a click restarts it; respect reduced motion.
- **Burger menu:** toggle `hidden` and `aria-expanded`.

Link targets: `/klimatyzacja`, `/ogrzewanie-postojowe`, `/webasto`, `/eberspacher`, `/defa`, `/cennik`, `/galeria`, `/o-firmie`, `/kontakt`, `/tunap`, `/dezynfekcja-bg`, `/konserwacja`.

### 4. Subpages
Follow `BRAND.md` › Subpages: every page is Header › PageHero › content › CTABanner › Footer. Keep each page's copy, data arrays and prices exactly; only the markup changes.

### 5. Check
- `npm run build` passes.
- Every page looks right at 1440px and 390px; compare the homepage with the canvas boards.
- No `/_blob/`, Barlow, `data-theme` or `kk-theme` is left.
- No "rok założenia" with 1989, no "Ogrzewacze postojowe".
- Then deploy to demo.klima-kar.pl for the owner.

## Already applied to `src/` (2026-10-12)

Fact fixes only. Files:
- `Footer.astro`
- `o-firmie.astro`: 1989 timeline title and StatCard.
- `klimatyzacja.astro`: meta, hero text, and the "Skuteczne naprawy" card without the regeneration price.
- `index.astro`: badge, stats, "Ogrzewanie postojowe", "Skuteczne naprawy".

Verified: `npm run build` passes (Node 22.23.1, 15 pages), and the built HTML has no "rok założenia", "Ogrzewacze postojowe" or "działamy od 1989".

## Migration done (2026-10-12)

All five steps are complete: 15 pages build, and each was checked at 1440px and 390px (later also at 800, 1024, 1280, 1366 and 1920px). The site is merged into `main` and published at <http://demo.klima-kar.pl/> on every push (`.github/workflows/deploy.yml`).

- Components live in `src/components/` (one per design-system component, plus `PriceCards`/`PriceGroup` and `Seasons`). Tailwind is removed; `src/styles/global.css` is only a document reset.
- `src/styles/szron.css` is this folder's `szron.css` with these fixes, found while checking pages:
  - font `@import` removed (the fonts are `<link>`ed in `BaseLayout`);
  - `.kk-root` uses `overflow: clip`, so the ContentSection heading can stick;
  - `:where(.kk-root) a` resets link colour without overriding `.kk-btn--primary`, `.kk-link` and `.kk-cta-tel`;
  - `.kk-round.kk-blue` sets the brand background (the burger rendered white on white);
  - `.kk-article p`, `.kk-stats p` and `.kk-video p` skip `.kk-eyebrow` (they turned eyebrows grey and 17px);
  - mobile: buttons may wrap, the month-banner CTA spans the full width, and StatGrid numbers scale down;
  - `.kk-h2`, `.kk-pagehero-title` and `.kk-card-title` get `overflow-wrap: break-word` as a safety net;
  - `.kk-foot-bottom a` has no underline, as on the approved homepage;
  - `.kk-grad` pads its box by `.16em` top and bottom (cancelled by negative margins): `background-clip: text` only paints inside the box, so descenders of the hero h1 and the StatGrid numbers were cut;
  - StatGrid numbers are `clamp(22px, 3.1cqi, 44px)` (were up to 64px), so "Wrocław" and "Rodzinna" fit their quarter of the bar at every width;
  - footer logos are larger (20 / 31 / 33px, same 24:37:40 balance) and wrap when narrow;
  - `.kk-price-cards--2` is a 2-column variant of the refrigerant price cards (four cards on /cennik);
  - `.kk-more` is the "Dowiedz się więcej →" line that ServiceCard and PartnerCard show when they link
    somewhere (brand blue; white on brand and spotlight cards; underlined on card hover).
  - `.kk-years` lays out any number of year buttons in equal columns (was fixed at three; the homepage
    YearTimeline has four since the 2009 authorisation got its own year); on mobile they form a 2×2 grid. Each `.kk-year` is a top-aligned flex column, so years line up when one label wraps to more lines (buttons centre their content by default).
  - mobile: `.kk-products` (ProductCard grid) stacks the cards in one column instead of the side-scrolling
    row (owner, 2026-10-13: no horizontal scroll anywhere).
  - mobile: `.kk-price-group .kk-price-row` stacks the price under the service in every row (`flex-direction: column`); with `flex-wrap` the price stayed on the right when the row fitted and dropped to the left when it didn't, so rows zigzagged (owner, 2026-11-25). Other `.kk-price-row` uses (the /kontakt opening hours) keep `flex-wrap`.
  - `.kk-headbar` makes the header wrapper sticky (UX request, 2026-10-14); once scrolled (`is-stuck`) the
    pill uses `--frost-form`, a `--brand-line` border and the new `--shadow-sticky` token, so it stands
    out from the light ground and white cards (it blended in with the white frost edge), and the mobile menu scrolls if taller than
    the screen. On mobile `.kk-headbar.is-hidden` slides it away while scrolling down and back on scroll up,
    so it and the bottom call bar don't both cover the content (owner, 2026-10-14). `.kk-nav--pill` / `.kk-nav-pill` is the floating highlight that slides between nav links
    (set up by `src/scripts/header.ts`; without JS the current link keeps its own white background).
    `global.css` adds `scroll-padding-top` so anchors land below the header.
  - the two page-background glows behind the header are classes (`.kk-glow--top-ice`, `.kk-glow--top-brand`,
    were inline styles in the layouts); on mobile they are smaller and fainter (owner, 2026-10-14: the
    760px ice glow turned the whole top of the phone screen blue). Desktop is unchanged.
  - `.kk-frost` and `.kk-btn--frost` declare `-webkit-backdrop-filter` before `backdrop-filter`. Since Astro 7
    (Vite 8, Lightning CSS minifier) the later declaration wins, so the old order dropped the unprefixed
    `backdrop-filter` and Chrome and Firefox lost the frost blur.
    Astro builds client code for `esnext`, so the minifier also dropped the `-webkit-` copy; `css-target.mjs`
    (Vite `build.cssTarget`, both Astro configs) keeps it for Safari and iOS before 18.
  - comments removed (comment policy, 2026-12-01); the design copy keeps them.

## Changes after the migration

These differ from `homepage.dc.html` and the component previews on purpose. Don't revert them from the design files. They are listed in [changes-after-migration-1.md](changes-after-migration-1.md) (2026-10-12 to 2026-10-13) and [changes-after-migration-2.md](changes-after-migration-2.md) (from the brand sites, 2026-10-13).
