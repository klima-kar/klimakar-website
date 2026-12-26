import { strony } from '../src/data/strony.ts';

const [{ url: main }, ...brandSites] = strony;
const old = main.replace('https:', 'http:');
const expected = [
  [main, main],
  [old, main],
  [`${main}?strona=cennik`, `${main}cennik/`],
  [`${main}sitemap-index.xml`, `${main}sitemap-index.xml`],
  [`${main}status.json`, `${main}status.json`],
  ...brandSites.map(({ url }) => [url, url]),
];

const results = await Promise.all(
  expected.map(async ([from, to]) => {
    const response = await fetch(from, { signal: AbortSignal.timeout(20_000) }).catch((error) => ({ ok: false, status: error.message, url: from }));
    const ok = response.ok && response.url === to;
    return { ok, line: `${ok ? 'ok  ' : 'FAIL'} ${from} -> ${response.url} (${response.status})` };
  }),
);
console.log(results.map((r) => r.line).join('\n'));
console.log('By hand: send the contact form, answer the e-mail with "Odpowiedz", log in to /panel/.');
process.exit(results.every((r) => r.ok) ? 0 : 1);
