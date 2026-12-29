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
  // Strip any query (e.g. #/admin?demo-admin=1) so the page segment stays clean.
  const clean = hash.split('?')[0];
  const [first = '', second = ''] = clean.replace(/^#\/?/, '').split('/');
  if (first === 'listing' && second) return { page: null, listingId: decodeURIComponent(second) };
  return { page: (PAGES as readonly string[]).includes(first) ? (first as Page) : null, listingId: null };
}

/**
 * Demo-only admin gate (hiding, not real security): the admin panel is shown
 * only when the URL carries ?demo-admin=1 — either in the search part
 * (?demo-admin=1#/admin) or inside the hash (#/admin?demo-admin=1).
 */
export function hasDemoAdminFlag(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (new URLSearchParams(window.location.search).get('demo-admin') === '1') return true;
    const hashQuery = window.location.hash.split('?')[1] ?? '';
    return new URLSearchParams(hashQuery).get('demo-admin') === '1';
  } catch {
    return false;
  }
}
