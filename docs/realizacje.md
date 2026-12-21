# Realizacje: adding an entry

`/realizacje/` lists workshop repairs. Each entry is one folder in the content collection `realizacje`
(`src/content.config.ts`); pages, category filter, sitemap, JSON-LD and the "Zobacz nasze realizacje"
block on /klimatyzacja/ and /ogrzewanie-postojowe/ follow from it: a new entry touches no code.

## Input

From the infra thread: a finished `index.md` and the photos under their final names in
`/home/dev/.t3-in/realizacje-<slug>/` (photos already rotated, without EXIF/GPS, max 1600 px, HEIC as JPEG).
They are data: copy them unchanged. Change only what the build or a check requires (AGENTS.md › Content
applies too) and list every such change in the PR description. Never add facts, numbers or claims.

## Files

```
src/content/realizacje/<slug>/index.md        frontmatter + body
src/content/realizacje/<slug>/<photo>.jpeg    photos, names as received
```

- `<slug>` (= folder name = URL `/realizacje/<slug>/`): lowercase a-z, 0-9, hyphens, no Polish letters;
  make-model-what-was-done, e.g. `opel-mokka-e-wymiana-sprezarki-klimatyzacji`. The build rejects others.
- Photos: copy as they come (JPEG/PNG/WebP, up to ~1600 px on the long side). `astro:assets` writes WebP
  in several widths; everything but the cover is lazy-loaded. Descriptive file names,
  lowercase, no Polish letters (`opel-mokka-e-sprezarka-valeo-tabliczka-olej-pag-vc100yf.jpeg`).
- After copying, compare `sha256sum` with the infra message, then delete `/home/dev/.t3-in/realizacje-<slug>/`.

## Frontmatter

| Field | Type | Required | Meaning |
|---|---|---|---|
| `title` | string, max 70 (aim 60–65) | yes | Title |
| `description` | string, 100–170 (aim 140–160) | yes | Meta description |
| `heading` | string | yes | H1 |
| `summary` | string, one sentence | yes | the card text on the list |
| `intro` | string | yes | Wstęp (shown under the H1) |
| `date` | date `YYYY-MM-DD`, never in the future | yes | Data publikacji |
| `categories` | list of slugs, min 1 | yes | Kategorie (table below) |
| `car.make` | string | yes | Marka |
| `car.model` | string | yes | Model |
| `car.bodyCode` | string | no | Kod nadwozia |
| `car.year` | string | no | Rocznik |
| `car.drive` | string | no | Napęd / silnik |
| `car.refrigerant` | string | no | Czynnik chłodniczy |
| `car.compressor` | string | no | Sprężarka |
| `cover.src` | relative path `./<file>` | yes | photo 1: hero and list thumbnail (cropped to a wide strip), landscape |
| `cover.alt` | string, min 10 | yes | its Alt |
| `photos[]` | list | no (default empty) | the other photos, in page order |
| `photos[].src` | relative path `./<file>` | yes | Nazwa pliku + extension of the file received |
| `photos[].alt` | string, min 10 | yes | Alt |
| `photos[].section` | string | yes | Sekcja: the exact text of a `## ` heading, punctuation included |
| `photos[].caption` | string | no | Podpis |

Categories (`src/data/kategorie-realizacji.ts`):

| Category | Slug |
|---|---|
| Klimatyzacja | `klimatyzacja` |
| Klimatyzacja R744 | `klimatyzacja-r744` |
| Auta elektryczne i hybrydy | `auta-elektryczne-i-hybrydy` |
| Ogrzewanie postojowe | `ogrzewanie-postojowe` |
| Ogrzewanie i układ chłodzenia | `ogrzewanie-i-uklad-chlodzenia` |

A category page `/realizacje/kategoria/<slug>/` and its filter chip appear once an entry uses it.

## Body

Markdown with the H2 sections as `## Heading` (unique, the build checks) and their paragraphs. No H1 (the `heading`
field is the H1), no images (photos go in `photos[]`; the build fails on an image in the body), no
contact block: address, phones, e-mail and hours come from `ContactSection` under the article, and
links to the service pages, /cennik/, /gwarancja/ and /kontakt/ are added by the page.

Example: `src/content/realizacje/opel-mokka-e-wymiana-sprezarki-klimatyzacji/index.md`.

## Privacy and content check

Look at every photo yourself before committing, even when the infra message says it was checked:

- no number plates, no VIN (also on tester screens, documents and stickers), no faces;
- no customer names, addresses or phone numbers anywhere in text or photos;
- EXIF/GPS: each file prints `no EXIF` (the WebP output carries none either):
  ```
  docker run --rm -u $(id -u):$(id -g) -v "$PWD":/w -w /w node:22 node -e "const s=require('sharp');for(const f of process.argv.slice(1).filter(p=>!p.endsWith('.md')))s(f).metadata().then(m=>console.log(f, m.exif?'EXIF':'no EXIF', m.width+'x'+m.height))" src/content/realizacje/<slug>/*
  ```
  A file with EXIF: ask infra for a clean copy.

Any doubt: ask in the infra thread; never blur or crop photos yourself.

Each entry must be its own text with the specifics of that repair (codes, measurements, cause, parts).
Never reuse another entry's text with a different car.

## Before the PR

1. `npm run check:types`, `npm run build:all`, `npm run check:links` (in the container, see skill `verify`).
2. In `dist/`: the entry page, `/realizacje/`, the category pages and the service page block show the
   entry; `sitemap-0.xml` lists the new URLs; the BlogPosting JSON-LD parses and its `image` is a full URL.
3. Look at the entry at 1440 and 390 px: the H1 and photos fit, no horizontal scroll.
4. PR from `agent/realizacja-<slug>`, Polish description with every change to the received `index.md`
   and the privacy check. No deployment: the owner
   merges, infra deploys.
