import { getCollection, type CollectionEntry } from 'astro:content';
import type { CategorySlug } from './kategorie-realizacji';

export type Realizacja = CollectionEntry<'realizacje'>;

/** Entries, newest first; optionally only one category. */
export async function getRealizacje(category?: CategorySlug): Promise<Realizacja[]> {
  const entries = await getCollection('realizacje', (e) => !category || e.data.categories.includes(category));
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.data.heading.localeCompare(b.data.heading, 'pl'));
}

export const formatDate = (date: Date) =>
  date.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
