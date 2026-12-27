export const PAGES = [
  'offers', 'alerts', 'results', 'dashboard', 'host', 'add', 'messages', 'verification', 'notifications',
  'payments', 'plans', 'admin', 'compare', 'invoices', 'profile', 'landing', 'help', 'policies', 'favorites',
] as const;

export type Page = (typeof PAGES)[number];

export function hashFor(page: Page | null, listingId: string | null): string {
  if (listingId) return `#/listing/${encodeURIComponent(listingId)}`;
  return page ? `#/${page}` : '#/';
}

export function parseHash(hash: string): { page: Page | null; listingId: string | null } {
  const [first = '', second = ''] = hash.replace(/^#\/?/, '').split('/');
  if (first === 'listing' && second) return { page: null, listingId: decodeURIComponent(second) };
  return { page: (PAGES as readonly string[]).includes(first) ? (first as Page) : null, listingId: null };
}
