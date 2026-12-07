# Klima-Kar — website

Website for **Klima-Kar**, a family car air-conditioning and parking-heater workshop in Wrocław
(ul. Grota-Roweckiego 129). Static Astro site in the **Szron** design ("frost": frosted glass over
an icy blue ground, the logo's blues doing all the colour work).

- **Production:** <https://klima-kar.wroclaw.pl/> on OVH (the brand sites too). The old sites' code
  is in the private repo (see "Private files").
- **Preview of this site:** <http://demo.klima-kar.pl/>.
- **Brand sites** (one page each, same repo, same design): <https://webasto.wroclaw.pl/> and
  <https://eberspaecher.wroclaw.pl/>, built from `sites/`. Previews:
  <http://demo.klima-kar.pl/strony/webasto/> and <http://demo.klima-kar.pl/strony/eberspaecher/>.

## Tech stack

- **[Astro](https://astro.build/) 7**: static output, clean directory URLs (`/cennik/index.html`).
- **Styling**: one stylesheet, `src/styles/szron.css` (Szron tokens as CSS variables plus every
  `kk-` component class). `src/styles/global.css` is only a document reset. No Tailwind, no dark mode.
- **Fonts**: Onest (body) + Unbounded (display), from Google Fonts.
- **Icons**: [`lucide-astro`](https://lucide.dev/), 24px, stroke 1.8, always inside an IconTile.
- **Interactivity**: a few small vanilla scripts. No client framework.
- **Contact form backend**: `public/contact.php` (PHP `mail()`), for OVH shared hosting.

## Design system

`design/szron/` holds the reference design: `BRAND.md` (the brand book; read it before changing any
page), the original `szron.css` and `tokens.json`, `components/<Name>.html` reference markup and the
approved `homepage.dc.html`. `src/styles/szron.css` is a patched copy. Durable content and design
rules are in `AGENTS.md`; the code in `src/` wins over the design files.

## Project structure

```
├── src/
│   ├── layouts/BaseLayout.astro   # <head>, SEO, JSON-LD, fonts, kk-root wrapper + ambient glows
│   ├── components/                # Szron components (Header, PageHero, CTABanner, cards, sections, …)
│   ├── pages/                     # one file per route (17 pages incl. /panel/)
│   └── styles/                    # szron.css + global.css
├── public/
│   ├── images/                    # photos, product shots; images/brand/ = logos, K mark, snowflakes
│   ├── contact.php, panel/api.php # PHP: form handler, panel API
│   ├── .htaccess                  # old ?strona= URL redirects, HTTPS, gzip, caching, headers (OVH)
│   └── CNAME                      # demo.klima-kar.pl (GitHub Pages)
├── design/szron/                  # reference design (see "Design system")
├── sites/                         # the two one-page brand sites (see "Brand sites" below)
├── scripts/                       # og images (`npm run og`), `check:ads`, `check:links` (internal links in every dist)
├── private/                       # clone of the private repo, not tracked here (see "Private files")
└── .github/workflows/             # deploy.yml (demo), platform.yml (PR checks), production-build.yml (`site-build`)
```

## Brand sites (webasto.wroclaw.pl, eberspaecher.wroclaw.pl)

Two one-page sites for the authorised Webasto and Eberspächer service. They reuse the main site's
stylesheet, components and data; each is its own Astro build (`sites/<name>/astro.config.mjs`, shared
config in `sites/microsite.config.mjs`, sections in `sites/shared/MicrositePage.astro`) with its own
domain and `dist-<name>/` output.

- **Content:** `sites/<name>/brand.ts` holds what differs per brand; data shared with the main site
  lives in `src/data/` (`sterowanie.ts`, `ogrzewanie.ts`, `strony.ts`: the three sites' URLs). The
  notice and days off come from the panel (see "Panel").
- **Prices:** the diagnostics price (250 zł brutto) and the installation range (od 6.500 zł) in
  `sites/shared/MicrositePage.astro` are copied from /cennik and /ogrzewanie-postojowe; update them together.
- **Images** are imported, so each build ships only the files it uses and paths follow `base`.
- **Contact:** the main site's `ContactForm`. The build copies `public/contact.php` into
  `dist-<name>/`; the e-mail subject names the domain it came from.
- **Measurement:** the main site's GTM container and cookie banner (`ConsentHead.astro`,
  `CookieConsent.astro`), production builds only; the policy link goes to the main site's /rodo/#cookies.

```bash
npm run dev:webasto          # http://localhost:4322
npm run dev:eberspaecher     # http://localhost:4323
npm run build:webasto        # → dist-webasto/
npm run build:eberspaecher   # → dist-eberspaecher/
npm run build:all            # main site + both brand sites
```

**Deploying:** the brand sites ship in the same `site-build` artifact as the main site (see
"Deployment"). Their Search Console files come from `sites/public/`.

## Private files

This repo is public. The Google Ads campaigns (budgets, keywords, change log), the launch checklist
`WDROZENIE.md` and the old sites' code (`archive/produkcja-2026-10-14.tar.gz`) are in the private repo
[karpiq24/klimakar-private](https://github.com/karpiq24/klimakar-private). Clone it into `private/`
(gitignored here); `npm run check:ads` and `npm run ads:csv` read `private/ads/campaigns.yaml`:

```sh
git clone https://github.com/karpiq24/klimakar-private.git private
```

## Development

```bash
npm install
npm run dev        # dev server at http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
```

Node ≥ 22.12 (see `package.json` › `engines`).

## Deployment

### Preview: demo.klima-kar.pl (GitHub Pages)

Every push to `main` runs `.github/workflows/deploy.yml`: `npm run build:demo` (the main site plus both
brand sites under `/strony/<name>/`, with `PUBLIC_NOINDEX=true`, so every page has `noindex, nofollow`)
is published to GitHub Pages at <http://demo.klima-kar.pl/> (`public/CNAME`). PHP doesn't run there,
so the contact form and the panel can't send on the demo.

### Production: klima-kar.wroclaw.pl (OVH web hosting)

The launch checklist (Polish) is `private/WDROZENIE.md`. Changes are published by infra `deploy` on
the owner's command: it uploads the `site-build` artifact of `.github/workflows/production-build.yml`
(built without `PUBLIC_NOINDEX`, so only `panel/` has `noindex`) and never deletes on the server.
PHP must be enabled (the OVH default). `public/.htaccess` sends every old `/?strona=…` URL to its new
page with one 301 and handles HTTPS, www, gzip, caching and security headers.

For the panel, also upload `prywatne/klimakar-panel.php` to the FTP root once (see "Panel" below).

After deploying, check that `/` loads, that `https://klima-kar.wroclaw.pl/?strona=cennik` lands on
`/cennik/`, that the form sends an e-mail (and "Odpowiedz" reaches the customer), that
`/sitemap-index.xml` is reachable and that HTTP redirects to HTTPS.

## SEO

Canonical URLs and the sitemap use the production domain (`site` in `astro.config.mjs`, `siteUrl` in
`BaseLayout`), also on the demo. Each page has a Polish title, meta description, canonical URL and
Open Graph tags; `BaseLayout` adds JSON-LD `AutoRepair` data; `@astrojs/sitemap` builds the sitemap.

## Contact form

`src/components/ContactForm.astro` validates on the client and posts JSON to `/contact.php`
with `fetch`. The fields are `name` and `email` (required), `phone` (required when
the preferred contact is `telefon`), `contact`, `car`, `vin`, `message`, plus a hidden `website`
honeypot. After a confirmed send it pushes `form_submit_success` to the dataLayer (GTM conversion). The PHP handler:

- accepts POST only; a filled honeypot (`website`, off-screen, not `display:none`) returns a silent success;
- spam checks: a signed time token (`GET contact.php?token`, fetched by the form on first
  focus; missing or forged → error, younger than 3 s → silently dropped, older than a day → error),
  at most 5 enquiries per IP per hour, no links in the name or car fields and at most one in the message.
  The HMAC key (`klimakar-formularz.key`) and the counts (`klimakar-formularz-limity.json`) are created
  automatically in the FTP root next to `www/`, shared by the three domains; don't delete or upload them;
- sanitises input and requires `name` and `email`;
- emails `serwis@klima-kar.pl` via PHP `mail()`;
- returns JSON `{success, message}`, shown under the submit button.

## Panel: notice and days off

The owner edits the notice (komunikat) and extra days off at <https://klima-kar.wroclaw.pl/panel/>.
No rebuild or upload is needed for these.

- `src/pages/panel/index.astro` is the page (noindex, not in the sitemap or robots.txt);
  `public/panel/api.php` logs in (password, PHP session, 5 failed tries per IP per 15 minutes) and
  writes **`www/status.json`** on the server: `{komunikat, dniWolne: [{od, do?}], zmieniono}`.
- All three sites read that file in the browser (`src/scripts/site-status.ts`; the brand sites and the
  demo cross-origin, allowed in `.htaccess`). `Komunikat.astro` shows the notice whenever the text isn't
  empty, regardless of the dates. `open-status.ts` treats the days off like public holidays. If the file
  can't be loaded: no notice, public holidays only.
- `status.json` exists only on the server. It is never in `dist/`; don't create or upload one.
- **Password:** `npm run panel:haslo` (random) or `npm run panel:haslo -- "<hasło>"` writes
  `prywatne/klimakar-panel.php` (only the PBKDF2 hash) and `prywatne/panel-haslo.txt` (the password, for
  the owner). `prywatne/` is git-ignored. Upload `klimakar-panel.php` to the FTP root, **next to** `www/`,
  not into it. Uploading a new one changes the password.
- The panel works only on production (PHP); the demo page says so. The demo's sites show the example
  notice and days off from `demo/status-demo.json` (copied to `dist/` by `npm run build:demo` only;
  the PUBLIC_NOINDEX build reads `/status-demo.json`).
- The failed-login counter is `klimakar-panel-proby.json` in the FTP root.
