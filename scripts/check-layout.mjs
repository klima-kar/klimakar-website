import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright-core';
import { htmlFiles, pageUrlOf, siteDirs } from './lib/built-html.mjs';

const WIDTHS = [390, 1024, 1366, 1440];
const PARALLEL_PAGES = 4;
// WHY: FitHeadings.astro refits the headings 150 ms after a resize.
const REFIT_MS = 150;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json' };

const serve = (root) =>
  new Promise((resolve) => {
    const server = createServer((req, res) => {
      const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
      let file = join(root, path);
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
      if (!existsSync(file)) return res.writeHead(404).end();
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
    }).listen(0, '127.0.0.1', () => resolve(server));
  });

function inspect() {
  const problems = [];
  const width = document.documentElement.clientWidth;
  const quote = (el) => `"${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 50)}"`;
  const visible = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  if (document.scrollingElement.scrollWidth > width) problems.push(`scrolls sideways (${document.scrollingElement.scrollWidth}px)`);

  for (const el of document.querySelectorAll('h1, h2, h3, .kk-price-big, .kk-stat-n')) {
    if (!visible(el)) continue;
    if (el.style.fontSize) problems.push(`heading ${quote(el)} does not fit and was shrunk; add a soft hyphen: {"Bezpieczeń\\u00ADstwo"}`);
  }
  const clipperOf = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (getComputedStyle(p).overflowX !== 'visible' && p.clientWidth < width) return p;
    }
    return null;
  };
  const cutOff = (box, clipper) => /hidden|clip/.test(getComputedStyle(clipper).overflowX) && box.right > clipper.getBoundingClientRect().right + 1;
  const walker = document.createTreeWalker(document.querySelector('.kk-root') ?? document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement;
    if (!walker.currentNode.data.trim() || el.closest('script, style, [aria-hidden="true"]') || !visible(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    const box = range.getBoundingClientRect();
    const clipper = clipperOf(el);
    if (clipper) {
      if (box.width && cutOff(box, clipper)) problems.push(`text ${quote(el)} is cut off`);
      continue;
    }
    if (box.width && (box.right > width + 1 || box.left < -1)) problems.push(`text ${quote(el)} leaves the screen`);
    const card = el.closest('.kk-card, .kk-frost');
    if (card && box.width && box.right > card.getBoundingClientRect().right + 1) problems.push(`text ${quote(el)} overflows its card`);
  }

  for (const el of document.querySelectorAll('main *, footer *')) {
    if (el.closest('svg, [aria-hidden="true"]') || !visible(el) || clipperOf(el)) continue;
    if (el.getBoundingClientRect().right > width + 1) {
      problems.push(`<${el.localName} class="${el.className}"> is wider than the screen`);
      break;
    }
  }

  const phones = [...document.querySelectorAll('a[href^="tel:"]')].filter(visible);
  if (!phones.some((el) => /\d{3}/.test(el.textContent))) problems.push('no visible phone number');

  const consent = [...document.querySelectorAll('[data-consent]')].map((b) => b.getBoundingClientRect());
  if (consent.length !== 2) problems.push('the cookie banner needs "Odrzuć" and "Akceptuj"');
  else if (Math.abs(consent[0].width - consent[1].width) > 1 || Math.abs(consent[0].height - consent[1].height) > 1) problems.push('"Odrzuć" and "Akceptuj" differ in size');
  return [...new Set(problems)];
}

const errors = [];
const jobs = [];
const servers = [];
for (const root of siteDirs) {
  const server = await serve(root);
  servers.push(server);
  for (const file of htmlFiles(root)) {
    const url = pageUrlOf(root, file);
    if (/google[0-9a-f]+\.html$|^\/panel\/$/.test(url)) continue;
    jobs.push({ where: `${root}${url}`, address: `http://127.0.0.1:${server.address().port}${url}` });
  }
}

const browser = await chromium.launch({ channel: process.env.GITHUB_ACTIONS ? 'chrome' : undefined });
const queue = [...jobs];
await Promise.all(
  Array.from({ length: PARALLEL_PAGES }, async () => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
    await context.addInitScript((refitMs) => {
      const setTimer = window.setTimeout;
      window.setTimeout = (run, ms, ...args) => setTimer(run, ms > refitMs ? ms : 0, ...args);
    }, REFIT_MS);
    for (let job = queue.shift(); job; job = queue.shift()) {
      const page = await context.newPage();
      page.on('pageerror', (error) => errors.push(`${job.where}: script error: ${error.message}`));
      await page.goto(job.address, { waitUntil: 'load' });
      if (!(await page.evaluate(() => document.fonts.ready.then(() => ['Unbounded', 'Onest'].every((name) => [...document.fonts].some((f) => f.family.includes(name) && !f.family.includes('fallback') && f.status === 'loaded')))))) throw new Error('the web fonts did not load; the measurements would be wrong');
      for (const width of WIDTHS) {
        await page.evaluate((to) => {
          const refitted = (resolve) => addEventListener('resize', () => setTimeout(() => requestAnimationFrame(() => setTimeout(resolve))), { once: true });
          window.refitted = innerWidth === to || new Promise(refitted);
        }, width);
        await page.setViewportSize({ width, height: width < 800 ? 844 : 900 });
        await page.evaluate(() => window.refitted);
        for (const problem of await page.evaluate(inspect)) errors.push(`${job.where} @${width}px: ${problem}`);
      }
      await page.close();
    }
  }),
);
await browser.close();
for (const server of servers) server.close();

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} layout problem(s).`);
  process.exit(1);
}
console.log(`OK: ${jobs.length} pages fit at ${WIDTHS.join(', ')} px.`);
