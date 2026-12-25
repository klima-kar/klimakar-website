import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categorySlugs } from './data/kategorie-realizacji';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const todayInPoland = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });

const realizacje = defineCollection({
  loader: glob({
    pattern: '*/index.md',
    base: './src/content/realizacje',
    generateId: ({ entry }) => {
      const slug = entry.split('/')[0];
      if (!slugPattern.test(slug)) throw new Error(`realizacje: folder "${slug}" must be lowercase a-z, 0-9 and hyphens`);
      return slug;
    },
  }),
  schema: ({ image }) => {
    // WHY: the repo and the site are public: look at every photo and leave out any with a number plate, VIN (also on
    // stickers and tester screens), face or customer data; never blur or crop it, ask for another one.
    const photo = z.object({ src: image(), alt: z.string().trim().min(10) });
    return z.object({
      title: z.string().max(70),
      description: z.string().min(100).max(170),
      heading: z.string(),
      summary: z.string(),
      intro: z.string(),
      date: z.coerce.date().refine((d) => d.toISOString().slice(0, 10) <= todayInPoland(), 'the publication date is in the future'),
      categories: z.array(z.enum(categorySlugs)).min(1),
      car: z.object({
        make: z.string(),
        model: z.string(),
        bodyCode: z.string().optional(),
        year: z.union([z.string(), z.number()]).transform(String).optional(),
        drive: z.string().optional(),
        refrigerant: z.string().optional(),
        compressor: z.string().optional(),
      }),
      cover: photo,
      photos: z.array(photo.extend({ section: z.string(), caption: z.string().optional() })).default([]),
    });
  },
});

export const collections = { realizacje };
