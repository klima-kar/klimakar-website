import { readdirSync } from 'node:fs';
import { join, posix } from 'node:path';

export const siteDirs = ['dist', 'dist-webasto', 'dist-eberspaecher'];

export function* htmlFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

export const pageUrlOf = (root, file) =>
  '/' + posix.relative(root, file).split(/[\\/]/).join('/').replace(/(^|\/)index\.html$/, '$1');

const TOKEN = /<!--[\s\S]*?--!?>|<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1\b[^>]*>|<[!/]?[a-z][^>]*>|[^<]+|</gi;

/** Splits HTML into tags, texts, comments and whole script, style and svg elements, in document order. */
export const htmlTokens = (html) => html.match(TOKEN) ?? [];

export const markupOnly = (html) => htmlTokens(html).filter((token) => !/^<(?:!--|script\b)/i.test(token)).join('');

export const attr = (names) => new RegExp(`\\s(?:${names})\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'gi');

export const attrValues = (html, names) => [...html.matchAll(attr(names))].map((m) => m[1] ?? m[2] ?? m[3]);
