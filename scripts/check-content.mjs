import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { copyProblems } from './lib/copy-rules.mjs';
import { attrValues, htmlFiles, htmlTokens, markupOnly, pageUrlOf, siteDirs } from './lib/built-html.mjs';

const errors = [];
const report = (where, message) => errors.push(`${where}: ${message}`);

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', shy: '' };
const decodeEntities = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&(\w+);/g, (m, name) => ENTITIES[name] ?? m);
const plain = (s) => decodeEntities(s).replace(/\u00AD/g, '').replace(/\u00A0/g, ' ');

const INLINE_TAG = /^<\/?(?:strong|em|b|i|a|sub|sup|wbr)\b/i;
const tokenText = (token) => {
  if (!/^<./.test(token)) return token;
  if (/^<(?:style|svg)\b/i.test(token) || INLINE_TAG.test(token)) return '';
  return /^<\/?span\b/i.test(token) ? ' ' : '\n';
};
const visibleText = (html) =>
  plain(htmlTokens(html).map(tokenText).join(''))
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n[\s]*/g, '\n');

const metaText = (html) =>
  [
    html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '',
    ...[...html.matchAll(/<meta\b[^>]*(?:description|og:title)[^>]*>/gi)].flatMap((m) => attrValues(m[0], 'content')),
    ...attrValues(html, 'alt|title|aria-label'),
  ]
    .map(plain)
    .join('\n');

const amountsIn = (text) => [...text.matchAll(/(\d[\d ]*(?:[.,]\d+)?) ?(zł|€)(?!\p{L})/gu)].map((m) => `${m[1].replace(/ /g, '')} ${m[2]}`);
const amountsOffPriceList = { any: ['129 zł', '35 €'], '/dezynfekcja-bg/': ['129 zł', '219 zł', '299 zł', '49 zł'] };

const main = 'dist';
const priceList = existsSync(join(main, 'cennik/index.html'))
  ? new Set(amountsIn(visibleText(markupOnly(readFileSync(join(main, 'cennik/index.html'), 'utf8')))))
  : new Set();
const seen = { title: new Map(), description: new Map() };

function checkOrder(where, html, parts) {
  let from = 0;
  for (const [name, pattern] of parts) {
    const at = html.slice(from).search(pattern);
    if (at === -1) return report(where, `expected Header › PageHero › content › CTABanner or ContactSection › Footer; no ${name} in its place`);
    from += at + 1;
  }
}

function checkPage(root, file) {
  const html = markupOnly(readFileSync(file, 'utf8'));
  const url = pageUrlOf(root, file);
  const where = `${root}${url}`;
  const isPanel = root === main && url === '/panel/';

  const noindex = /<meta\b[^>]*noindex/i.test(html);
  if (noindex !== (isPanel || process.env.PUBLIC_NOINDEX === 'true')) report(where, noindex ? 'has noindex; only /panel/ and the preview build may' : 'noindex is missing');
  if (isPanel) return;

  const headings = html.match(/<h1\b/gi)?.length ?? 0;
  if (headings !== 1) report(where, `${headings} h1 elements, expected 1`);
  for (const [key, value] of [
    ['title', html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]],
    ['description', attrValues(html.match(/<meta\b[^>]*name="description"[^>]*>/i)?.[0] ?? '', 'content')[0]],
  ]) {
    if (!value?.trim()) report(where, `no ${key}`);
    else if (seen[key].has(value)) report(where, `the same ${key} as ${seen[key].get(value)}`);
    else seen[key].set(value, where);
  }
  if (root === main && url !== '/') {
    checkOrder(where, html, [
      ['Header', /<header\b[^>]*kk-header/],
      ['PageHero', /kk-pagehero/],
      ['CTABanner or ContactSection', /kk-cta-wrap|id="kontakt"/],
      ['Footer', /<footer\b[^>]*kk-footer/],
    ]);
  }

  const text = visibleText(html);
  for (const problem of copyProblems(`${text}\n${metaText(html)}`, url)) report(where, problem);
  for (const m of html.matchAll(/(?:aktualne|cena) na dzień\s*([\s\S]{0,40})/gi)) {
    if (!/^<span[^>]*data-today/.test(m[1])) report(where, '"aktualne na dzień" must be followed by <Today />');
  }
  const allowed = [...amountsOffPriceList.any, ...(amountsOffPriceList[url] ?? [])];
  for (const amount of new Set(amountsIn(text))) {
    if (!priceList.has(amount) && !allowed.includes(amount)) report(where, `${amount} is not on /cennik/; change the price in src/data/ceny.ts and /cennik/ first`);
  }
  for (const grid of html.split('class="kk-svc"').slice(1).map((rest) => rest.split('</section>')[0])) {
    for (const variant of ['brand', 'spotlight']) {
      const count = grid.split(`kk-svc-card--${variant}`).length - 1;
      if (count > 1) report(where, `${count} ${variant} cards in one grid, at most one`);
    }
  }
  if (url === '/dezynfekcja/' && root === main) {
    const withoutNote = html.replace(/<p class="kk-fineprint"[^>]*>[^<]*ozonow[^<]*<\/p>/i, '');
    if (/ozon(?:ow|uj)/i.test(withoutNote)) report(where, 'ozonowanie is one kk-fineprint line, not promoted');
  }
  if (/data-theme/.test(html)) report(where, 'the design has no dark mode');
  if (root === main && url === '/' && /DEFA|TUNAP/.test(html.match(/class="[^"]*kk-about-text[\s\S]*?<\/section>/)?.[0] ?? '')) report(where, 'the About section names only the Webasto and Eberspächer authorisations');
  if (/youtube|youtu\.be/i.test(html)) report(where, 'no YouTube films');
  for (const grid of html.split('class="kk-products"').slice(1).map((rest) => rest.split('</section>')[0])) {
    const firstRetired = grid.indexOf('kk-product--retired');
    if (firstRetired !== -1 && grid.lastIndexOf('kk-frost kk-card kk-product"') > firstRetired) report(where, 'retired products come last');
  }
}

const otherBrands = {
  'dist-webasto': /ebersp|easystart|hydronic|airtronic|\bdefa\b/i,
  'dist-eberspaecher': /webasto|telestart|thermo ?(?:top|connect|call|test)|air ?top|\bdefa\b/i,
};
const otherBrandPhotos = { '/webasto/': /eberspacher|eberspaecher/i, '/eberspacher/': /webasto/i, '/defa/': /webasto|eberspacher|eberspaecher/i };
const brandSiteHosts = /^https:\/\/(?:klima-kar\.wroclaw\.pl|www\.(?:instagram|facebook|google)\.com|maps\.app\.goo\.gl)\//;

function checkBrandSite(root) {
  const html = markupOnly(readFileSync(join(root, 'index.html'), 'utf8'));
  const other = html.match(new RegExp(`.{0,40}(?:${otherBrands[root].source}).{0,40}`, 'i'));
  if (other) report(root, `mentions another brand — "${other[0]}"`);
  for (const [tag] of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = attrValues(tag, 'href')[0] ?? '';
    if (/klimatyzacj|dezynfekcj|tunap/i.test(href)) report(root, `links to air conditioning: ${href}`);
    if (/^https?:/.test(href) && !brandSiteHosts.test(href)) report(root, `links outside the main site: ${href}`);
  }
}

const REALIZACJE = 'src/content/realizacje';
const privateData = [
  [/\b(?=[A-HJ-NPR-Z0-9]*\d)(?=[A-HJ-NPR-Z0-9]*[A-Z])[A-HJ-NPR-Z0-9]{17}\b/, 'a VIN'],
  [/\b(?!(?:BMW|DAF|DIN|DO|DOT|DTC|ECE|EU|ISO|KIA|MAN|MY|OD|PAG|SAE|VDA|VW) )[A-Z]{2,3} (?=[A-Z0-9]*\d)[A-Z0-9]{4,5}\b/, 'a number plate'],
  [/(?:\+48 ?)?\b\d{3}[ -]?\d{3}[ -]?\d{3}\b|\b\d{2} \d{3} \d{2} \d{2}\b/, 'a phone number'],
  [/[\w.+-]+@[\w-]+\.\w+/, 'an e-mail address'],
];

function checkRealizacje() {
  const sentences = new Map();
  for (const { name: slug } of readdirSync(REALIZACJE, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const where = join(REALIZACJE, slug);
    const source = readFileSync(join(where, 'index.md'), 'utf8');
    for (const [pattern, what] of privateData) {
      const found = source.match(pattern);
      if (found) report(where, `looks like ${what}: "${found[0]}"; remove private and contact data and keep the rest of the received text word for word`);
    }
    if (/^# /m.test(source.replace(/^---[\s\S]*?\n---/, ''))) report(where, 'no H1 in the body; the "heading" field is the H1');
    for (const sentence of source.split(/(?<=[.?])\s+|\n+/).map((s) => s.trim()).filter((s) => s.length > 60)) {
      if (sentences.has(sentence) && sentences.get(sentence) !== slug) report(where, `reuses a sentence from ${sentences.get(sentence)}: "${sentence.slice(0, 80)}…"; each entry is its own text`);
      sentences.set(sentence, slug);
    }
    for (const photo of readdirSync(where).filter((f) => f !== 'index.md')) {
      if (!/^[a-z0-9-]+\.(?:jpe?g|png|webp)$/.test(photo)) report(where, `${photo}: photo names are lowercase a-z, 0-9 and hyphens`);
      if (!source.includes(`./${photo}`)) report(where, `${photo} is not used in index.md`);
      const bytes = readFileSync(join(where, photo));
      if (['Exif\0\0', 'EXIF', 'eXIf'].some((marker) => bytes.includes(marker, 0, 'latin1'))) report(where, `${photo} carries EXIF (possibly GPS); leave it out and ask for a clean copy, do not strip or re-encode it yourself`);
    }
  }
}

const strayStyles = [
  [/#(?!000\b)[0-9a-f]{3,8}\b(?=[^{}]*[;}])|\b(?:rgb|hsl|oklch)a?\([^)]*\)/i, 'colours come from the tokens in src/styles/szron.css'],
  [/prefers-color-scheme|data-theme|kk-theme/, 'the design has no dark mode'],
  [/@tailwind|@apply/, 'no Tailwind; use the kk- classes'],
];

const PRICE_SOURCES = /(?:data\/ceny\.ts|pages\/(?:cennik|dezynfekcja-bg)\.astro)$/;

function checkPriceLiterals() {
  for (const dir of ['src', 'sites']) {
    for (const name of readdirSync(dir, { recursive: true }).filter((f) => /\.(?:astro|ts)$/.test(f) && !PRICE_SOURCES.test(f))) {
      const found = readFileSync(join(dir, name), 'utf8').match(/\d[\d ]*[ \u00A0]?zł(?!\p{L})/u);
      if (found) report(join(dir, name), `price "${found[0]}" typed by hand; use prices from src/data/ceny.ts`);
    }
  }
}

function checkStyles() {
  for (const dir of ['src', 'sites']) {
    for (const name of readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.astro') && !/(?:^|\/)(?:_galeria|GalleryGrid)\.astro$/.test(f))) {
      const source = readFileSync(join(dir, name), 'utf8');
      const css = [...source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>|\sstyle="([^"]*)"/g)].map((m) => `${m[1] ?? m[2]};`).join('\n');
      for (const [pattern, say] of strayStyles) {
        const found = css.match(pattern);
        if (found) report(join(dir, name), `${say} — "${found[0]}"`);
      }
    }
  }
}

function checkClasses(root) {
  const pages = [...htmlFiles(root)].map((file) => [file, readFileSync(file, 'utf8')]);
  const assets = readdirSync(join(root, '_astro')).filter((f) => /\.(?:css|js)$/.test(f)).map((f) => readFileSync(join(root, '_astro', f), 'utf8'));
  const inline = pages.flatMap(([, html]) => [...html.matchAll(/<(style|script)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => m[2]));
  const defined = new Set([...[...assets, ...inline].join('\n').matchAll(/\.((?:kk|mk)-[\w-]+)/g)].map((m) => m[1]));
  for (const [file, html] of pages) {
    const used = new Set(attrValues(markupOnly(html), 'class').flatMap((c) => c.split(/\s+/)).filter((c) => /^(?:kk|mk)-/.test(c)));
    for (const name of used) if (!defined.has(name)) report(file, `class ${name} has no style; use the kk- classes of src/styles/szron.css`);
  }
}

for (const root of siteDirs) {
  if (!existsSync(root)) {
    report(root, 'directory not found (run npm run build:all first)');
    continue;
  }
  for (const file of htmlFiles(root)) if (!/\/google[0-9a-f]+\.html$/.test(file)) checkPage(root, file);
  if (root !== main) checkBrandSite(root);
  checkClasses(root);
  if (existsSync(join(root, 'status.json'))) report(root, 'status.json is the owner\'s live file on the server; never build one');
}
for (const [url, pattern] of Object.entries(otherBrandPhotos)) {
  const file = join(main, url, 'index.html');
  if (!existsSync(file)) continue;
  const content = readFileSync(file, 'utf8').match(/<main>[\s\S]*<\/main>/)?.[0] ?? '';
  for (const src of [...attrValues(content, 'src'), ...[...content.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1])]) {
    if (pattern.test(src) && !src.includes('/brand/')) report(`${main}${url}`, `shows another brand's photo ${src}`);
  }
}
checkRealizacje();
checkStyles();
checkPriceLiterals();

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} content problem(s).`);
  process.exit(1);
}
console.log(`OK: content rules hold on ${seen.title.size} pages (${siteDirs.join(', ')}).`);
