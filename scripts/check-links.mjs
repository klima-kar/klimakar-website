import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { attr, attrValues, htmlFiles, markupOnly, pageUrlOf, siteDirs } from './lib/built-html.mjs';

const dirs = process.argv.slice(2).length ? process.argv.slice(2) : siteDirs;
const errors = [];
let pagesChecked = 0;
let linksChecked = 0;

function resolveFile(root, urlPath) {
  const rel = urlPath.replace(/^\/+/, '');
  if (posix.normalize(rel || '.').startsWith('..')) return null;
  const candidates = urlPath.endsWith('/') || rel === '' ? [join(root, rel, 'index.html')] : [join(root, rel), join(root, rel, 'index.html')];
  return candidates.find((p) => existsSync(p) && statSync(p).isFile()) ?? null;
}

const idCache = new Map();
function idsOf(file) {
  if (!idCache.has(file)) {
    const html = markupOnly(readFileSync(file, 'utf8'));
    const ids = attrValues(html, 'id');
    const anchorNames = [...html.matchAll(/<a\b[^>]*>/gi)].flatMap((tag) => attrValues(tag[0], 'name'));
    idCache.set(file, new Set([...ids, ...anchorNames]));
  }
  return idCache.get(file);
}

function references(html) {
  const refs = attrValues(html, 'href|src|poster|data-src');
  for (const m of html.matchAll(attr('srcset'))) {
    for (const part of (m[1] ?? m[2] ?? m[3]).split(',')) refs.push(part.trim().split(/\s+/)[0]);
  }
  return refs.filter(Boolean);
}

function decode(fn, value, where, errs) {
  try {
    return fn(value);
  } catch {
    errs.push(`${where}: malformed percent-encoding in "${value}"`);
    return null;
  }
}

for (const root of dirs) {
  if (!existsSync(root)) {
    errors.push(`${root}: directory not found (run the build first)`);
    continue;
  }
  for (const file of htmlFiles(root)) {
    pagesChecked++;
    const pageUrl = pageUrlOf(root, file);
    const html = markupOnly(readFileSync(file, 'utf8'));
    for (const raw of references(html)) {
      const ref = raw.replace(/&amp;/g, '&').trim();
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) continue;
      linksChecked++;
      const hashAt = ref.indexOf('#');
      const beforeHash = hashAt === -1 ? ref : ref.slice(0, hashAt);
      const fragment = hashAt === -1 ? '' : ref.slice(hashAt + 1);
      const urlPath = decode(decodeURIComponent, beforeHash.split('?')[0], file, errors);
      if (urlPath === null) continue;
      const absolute = urlPath === '' ? pageUrl : urlPath.startsWith('/') ? urlPath : posix.join(posix.dirname(pageUrl + 'x'), urlPath) + (urlPath.endsWith('/') ? '/' : '');
      const target = resolveFile(root, absolute);
      if (!target) {
        errors.push(`${file}: broken link "${raw}" (no file for ${absolute})`);
        continue;
      }
      const id = fragment ? decode(decodeURIComponent, fragment, file, errors) : null;
      const scrollsToTop = id?.toLowerCase() === 'top';
      if (id && !scrollsToTop && target.endsWith('.html') && !idsOf(target).has(id)) {
        errors.push(`${file}: broken anchor "${raw}" (no #${fragment} in ${target})`);
      }
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} broken internal link(s) in ${pagesChecked} page(s).`);
  process.exit(1);
}
console.log(`OK: ${linksChecked} internal links in ${pagesChecked} pages (${dirs.join(', ')}).`);
