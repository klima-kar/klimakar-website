// @ts-check
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// WHY: Astro keeps a full-size copy of every file the glob in src/components/Photo.astro matches, used or not.
/** @type {import('astro').AstroIntegration} */
export const pruneImages = {
  name: 'prune-images',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const out = fileURLToPath(dir);
      const text = readdirSync(out, { recursive: true, encoding: 'utf8' })
        .filter((f) => /\.(html|css|js|xml|json)$/.test(f))
        .map((f) => readFileSync(join(out, f), 'utf8'))
        .join('\n');
      for (const f of readdirSync(join(out, '_astro'))) {
        if (/\.(jpe?g|png|webp)$/i.test(f) && !text.includes(f)) rmSync(join(out, '_astro', f));
      }
    },
  },
};
