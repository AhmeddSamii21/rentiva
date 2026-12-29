import { formatNumber, type Listing } from './listings';

export type ResultsTab = 'all' | 'shop' | 'garage';
export type SortKey = 'relevance' | 'cheapest' | 'expensive' | 'largest';

export interface FilterState {
  minPrice: string;
  maxPrice: string;
  minArea: string;
  minLocationScore: number;
  maxDepositMonths: string;
}

export const EMPTY_FILTERS: FilterState = {
  minPrice: '',
  maxPrice: '',
  minArea: '',
  minLocationScore: 0,
  maxDepositMonths: '',
};

export interface AlertQuery {
  query: string;
  tab: ResultsTab;
  chips: string[];
  filters: FilterState;
}

export interface SavedAlert extends AlertQuery {
  id: string;
  createdAt: string;
  active: boolean;
}

export const CHIP_DEFS: { key: string; label: string; labelEn: string }[] = [
  { key: 'all', label: 'الكل', labelEn: 'All' },
  { key: 'shop', label: 'محلات', labelEn: 'Shops' },
  { key: 'garage', label: 'جراجات', labelEn: 'Garages' },
  { key: 'verified', label: 'موثّق بزيارة', labelEn: 'Visit verified' },
  { key: 'quality85', label: 'درجة مكان 85+', labelEn: 'Place score 85+' },
  { key: 'outdoor', label: 'أوت دور', labelEn: 'Outdoor' },
  { key: 'roller', label: 'رولر شاتر', labelEn: 'Roller shutter' },
  { key: 'access24', label: 'دخول 24 ساعة', labelEn: '24h access' },
  { key: 'cameras', label: 'كاميرات', labelEn: 'Cameras' },
];

const EXTRA_CHIP_KEYS = ['verified', 'quality85', 'outdoor', 'roller', 'access24', 'cameras'];

export function hashOf(text: string): number {
  let n = 0;
  for (let i = 0; i < text.length; i += 1) n += text.charCodeAt(i) * (i + 1);
  return n;
}

export function hasOutdoor(listing: Listing): boolean {
  return listing.features.some((f) => f.includes('أوت') || f.includes('تراس') || f.includes('خارجي'));
}

export function hasRollerShutter(listing: Listing): boolean {
  return listing.features.some((f) => f.includes('رولر'));
}

export function has24hAccess(listing: Listing): boolean {
  return listing.type === 'garage';
}

export function hasCameras(listing: Listing): boolean {
  return listing.type === 'garage' && hashOf(listing.id) % 2 === 0;
}

export function locationScore(listing: Listing): number {
  return Math.round(listing.score * 10);
}

function parseNum(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

const ALIASES: Record<string, string> = {
  '6 أكتوبر': 'october 6th of october اكتوبر السادس من',
  'الشيخ زايد': 'zayed sheikh zayed',
  'التجمع الخامس': 'tagamoa fifth settlement new cairo القاهرة الجديدة',
  'مدينة نصر': 'nasr city',
};

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/é/g, 'e')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function matchesQuery(listing: Listing, query: string): boolean {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = normalizeText(
    [
      listing.title,
      listing.titleEn ?? '',
      listing.area,
      listing.city,
      listing.activity,
      ALIASES[listing.city] ?? '',
      listing.type === 'shop' ? 'محل محلات shop' : 'جراج جراجات garage',
    ].join(' '),
  );
  return words.every((word) => haystack.includes(word));
}

export interface FilterContext {
  activity?: string | null;
  tab: ResultsTab;
  query: string;
  chips: string[];
  filters: FilterState;
}

export function matchesFilters(listing: Listing, ctx: FilterContext): boolean {
  if (ctx.tab !== 'all' && listing.type !== ctx.tab) return false;

  if (ctx.activity && listing.activity !== ctx.activity) return false;
  if (!matchesQuery(listing, ctx.query)) return false;

  for (const chip of ctx.chips) {
    if (chip === 'verified' && !listing.verifiedAt) return false;
    if (chip === 'quality85' && locationScore(listing) < 85) return false;
    if (chip === 'outdoor' && !hasOutdoor(listing)) return false;
    if (chip === 'roller' && !hasRollerShutter(listing)) return false;
    if (chip === 'access24' && !has24hAccess(listing)) return false;
    if (chip === 'cameras' && !hasCameras(listing)) return false;
  }

  const f = ctx.filters;
  const minPrice = parseNum(f.minPrice);
  const maxPrice = parseNum(f.maxPrice);
  const minArea = parseNum(f.minArea);
  const maxDeposit = parseNum(f.maxDepositMonths);

  if (minPrice !== null && listing.monthlyRent < minPrice) return false;
  if (maxPrice !== null && listing.monthlyRent > maxPrice) return false;
  if (minArea !== null && listing.sizeM2 < minArea) return false;
  if (f.minLocationScore > 0 && locationScore(listing) < f.minLocationScore) return false;
  if (maxDeposit !== null && listing.depositMonths > maxDeposit) return false;

  return true;
}

export function sortListings(listings: Listing[], sort: SortKey): Listing[] {
  const arr = [...listings];
  switch (sort) {
    case 'cheapest':
      return arr.sort((a, b) => a.monthlyRent - b.monthlyRent);
    case 'expensive':
      return arr.sort((a, b) => b.monthlyRent - a.monthlyRent);
    case 'largest':
      return arr.sort((a, b) => b.sizeM2 - a.sizeM2);
    default:
      return arr.sort((a, b) => b.score - a.score);
  }
}

export function isChipActive(chipKey: string, tab: ResultsTab, chips: string[]): boolean {
  if (chipKey === 'all') return tab === 'all';
  if (chipKey === 'shop') return tab === 'shop';
  if (chipKey === 'garage') return tab === 'garage';
  return EXTRA_CHIP_KEYS.includes(chipKey) && chips.includes(chipKey);
}

export function filterSummary(alert: AlertQuery, lang: 'ar' | 'en' = 'ar'): string {
  const en = lang === 'en';
  const parts: string[] = [];

  parts.push(alert.query.trim() ? (en ? `Area: ${alert.query.trim()}` : `منطقة: ${alert.query.trim()}`) : en ? 'All areas' : 'كل المناطق');

  if (alert.tab === 'shop') parts.push(en ? 'Shops' : 'محلات');
  else if (alert.tab === 'garage') parts.push(en ? 'Garages' : 'جراجات');

  for (const chip of alert.chips) {
    const def = CHIP_DEFS.find((c) => c.key === chip);
    if (def) parts.push(en ? def.labelEn : def.label);
  }

  const f = alert.filters;
  const minPrice = parseNum(f.minPrice);
  const maxPrice = parseNum(f.maxPrice);
  if (minPrice !== null || maxPrice !== null) {
    const from = minPrice !== null ? formatNumber(minPrice) : '…';
    const to = maxPrice !== null ? formatNumber(maxPrice) : '…';
    parts.push(en ? `Price EGP ${from} – ${to}` : `السعر ${from} – ${to} ج`);
  }
  const minArea = parseNum(f.minArea);
  if (minArea !== null) parts.push(en ? `${formatNumber(minArea)} m² or more` : `مساحة ${formatNumber(minArea)} م² فأكثر`);
  if (f.minLocationScore > 0) parts.push(en ? `Location score ${f.minLocationScore}+` : `درجة موقع ${f.minLocationScore}+`);
  const maxDeposit = parseNum(f.maxDepositMonths);
  if (maxDeposit !== null) parts.push(en ? `Deposit up to ${formatNumber(maxDeposit)} months` : `تأمين بحد أقصى ${formatNumber(maxDeposit)} شهر`);

  return parts.join(' · ');
}
