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

export const markupOnly = (html) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');

export const attr = (names) => new RegExp(`\\s(?:${names})\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'gi');

export const attrValues = (html, names) => [...html.matchAll(attr(names))].map((m) => m[1] ?? m[2] ?? m[3]);
