import type { ListingType } from './listings';

export interface ZonePricing {
  /** Demo rent per square metre per month (EGP), labelled as indicative only. */
  shopPerM2: number;
  garagePerM2: number;
}

export const HOST_ZONES: Record<string, ZonePricing> = {
  '6 أكتوبر': { shopPerM2: 220, garagePerM2: 170 },
  'الشيخ زايد': { shopPerM2: 265, garagePerM2: 205 },
  'التجمع الخامس': { shopPerM2: 245, garagePerM2: 185 },
  'مدينة نصر': { shopPerM2: 205, garagePerM2: 155 },
};

export const HOST_ZONE_NAMES = Object.keys(HOST_ZONES);

export function estimateMonthly(type: ListingType, zone: string, sizeM2: number): number {
  const pricing = HOST_ZONES[zone] ?? HOST_ZONES['6 أكتوبر'];
  const perM2 = type === 'shop' ? pricing.shopPerM2 : pricing.garagePerM2;
  return Math.round((sizeM2 * perM2) / 10) * 10;
}
