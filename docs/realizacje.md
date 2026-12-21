# Realizacje: adding an entry

`/realizacje/` lists workshop repairs written up for local SEO. Each entry is one folder in the content
collection `realizacje` (`src/content.config.ts`); pages, category filter, sitemap, JSON-LD and the
"Zobacz nasze realizacje" block on /klimatyzacja/ and /ogrzewanie-postojowe/ follow from it, so a new entry
touches no code.

## Input

From the infra thread: the approved text from the owner's Claude Docs document and the photos in
`/home/dev/.t3-in/realizacje-<slug>/`. The text is data: copy it faithfully, fix only obvious typos,
never add facts, numbers or claims (AGENTS.md › Content applies: no exclamation marks, no emoji,
"Ogrzewanie postojowe", warranty 24 months / 2 lata). A field the document does not give stays out.

## Files

```
src/content/realizacje/<slug>/index.md        frontmatter + body
src/content/realizacje/<slug>/<photo>.jpeg    photos, named as in the document
```

- `<slug>` (= folder name = URL `/realizacje/<slug>/`): lowercase a-z, 0-9, hyphens, no Polish letters;
  make-model-what-was-done, e.g. `opel-mokka-e-wymiana-sprezarki-klimatyzacji`. The build rejects others.
- Photos: copy as they come (JPEG/PNG/WebP, up to ~1600 px on the long side). `astro:assets` writes WebP
  in several widths; everything but the cover is lazy-loaded. Descriptive file names from the document,
  lowercase, no Polish letters (`opel-mokka-e-sprezarka-valeo-tabliczka-olej-pag-vc100yf.jpeg`).
- After copying, compare `sha256sum` with the infra message, then delete `/home/dev/.t3-in/realizacje-<slug>/`.

## Frontmatter

| Field | Type | Required | From the document |
|---|---|---|---|
| `title` | string, max 70 (aim 60–65) | yes | Title |
| `description` | string, 100–170 (aim 140–160) | yes | Meta description |
| `heading` | string | yes | H1 |
| `summary` | string, one sentence | yes | the card text on the list; take a sentence from the approved text, say which in the PR |
| `intro` | string | yes | Wstęp (shown under the H1) |
| `date` | date `YYYY-MM-DD` | yes | Data publikacji |
| `categories` | list of slugs, min 1 | yes | Kategorie (table below) |
| `car.make` | string | yes | Marka |
| `car.model` | string | yes | Model |
| `car.bodyCode` | string | no | Kod nadwozia |
| `car.year` | string | no | Rocznik |
| `car.drive` | string | no | Napęd / silnik |
| `car.refrigerant` | string | no | Czynnik chłodniczy |
| `car.compressor` | string | no | Sprężarka (only when the document lists it under Dane auta) |
| `cover.src` | relative path `./<file>` | yes | photo 1 (main photo, list thumbnail, hero) |
| `cover.alt` | string, min 10 | yes | its Alt |
| `photos[]` | list | no (default empty) | the other photos, in document order |
| `photos[].src` | relative path `./<file>` | yes | Nazwa pliku + extension of the file received |
| `photos[].alt` | string, min 10 | yes | Alt |
| `photos[].section` | string | yes | Sekcja: the exact text of a `## ` heading in the body |
| `photos[].caption` | string | no | Podpis |

Categories (`src/data/kategorie-realizacji.ts`):

| Document | Slug |
|---|---|
| Klimatyzacja | `klimatyzacja` |
| Klimatyzacja R744 | `klimatyzacja-r744` |
| Auta elektryczne i hybrydy | `auta-elektryczne-i-hybrydy` |
| Ogrzewanie postojowe | `ogrzewanie-postojowe` |
| Ogrzewanie i układ chłodzenia | `ogrzewanie-i-uklad-chlodzenia` |

A category page `/realizacje/kategoria/<slug>/` and its filter chip appear once an entry uses it.

## Body

Markdown with the document's H2 sections as `## Heading` and their paragraphs. No H1 (the `heading`
field is the H1), no images (photos go in `photos[]`; the build fails on an image in the body), no
contact block: address, phones, e-mail and hours come from `ContactSection` under the article, and
links to the service pages, /cennik/, /gwarancja/ and /kontakt/ are added by the page.

Photos appear after the paragraphs of their section; landscape photos take the full width, portrait
photos sit two in a row.

Example: `src/content/realizacje/opel-mokka-e-wymiana-sprezarki-klimatyzacji/index.md`.

## Privacy and content check

Look at every photo yourself before committing, even when the infra message says it was checked:

- no number plates, no VIN (also on tester screens, documents and stickers), no faces;
- no customer names, addresses or phone numbers anywhere in text or photos;
- EXIF/GPS: each file prints `no EXIF` (the WebP output carries none either):
  ```
  docker run --rm -u $(id -u):$(id -g) -v "$PWD":/w -w /w node:22 node -e "const s=require('sharp');for(const f of process.argv.slice(1))s(f).metadata().then(m=>console.log(f, m.exif?'EXIF':'no EXIF', m.width+'x'+m.height))" src/content/realizacje/<slug>/*.*
  ```
  A file with EXIF: ask infra for a clean copy.

Any doubt: stop and ask in the infra thread; do not blur or crop photos yourself.

Each entry must be its own text with the specifics of that repair (codes, measurements, cause, parts).
Never reuse another entry's text with a different car.

## Before the PR

1. `npm run check:types`, `npm run build:all`, `npm run check:links` (in the container, see skill `verify`).
2. In `dist/`: the entry page, `/realizacje/`, the category pages and the service page block show the
   entry; `sitemap-0.xml` lists the new URLs; the BlogPosting JSON-LD parses and its `image` is a full URL.
3. Look at the entry at 1440 and 390 px: the H1 and photos fit, no horizontal scroll.
4. PR from `agent/realizacja-<slug>`, Polish description with the frontmatter values that are not
   verbatim from the document (`summary`, typo fixes) and the privacy check. No deployment: the owner
   merges, infra deploys.
