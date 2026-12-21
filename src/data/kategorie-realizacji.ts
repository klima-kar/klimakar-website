export const categories = [
  { slug: 'klimatyzacja', label: 'Klimatyzacja', service: { label: 'Klimatyzacja samochodowa', href: '/klimatyzacja/' } },
  { slug: 'klimatyzacja-r744', label: 'Klimatyzacja R744', service: { label: 'Klimatyzacja R744', href: '/klimatyzacja/#r744' } },
  { slug: 'auta-elektryczne-i-hybrydy', label: 'Auta elektryczne i hybrydy', service: { label: 'R744 i auta elektryczne', href: '/klimatyzacja/#r744' } },
  { slug: 'ogrzewanie-postojowe', label: 'Ogrzewanie postojowe', service: { label: 'Ogrzewanie postojowe', href: '/ogrzewanie-postojowe/' } },
  { slug: 'ogrzewanie-i-uklad-chlodzenia', label: 'Ogrzewanie i układ chłodzenia', service: undefined },
] as const;

export type CategorySlug = (typeof categories)[number]['slug'];
export const categorySlugs = categories.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];
export const categoryBySlug = (slug: CategorySlug) => categories.find((c) => c.slug === slug)!;
