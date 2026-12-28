export type ListingType = 'shop' | 'garage';

export interface DemoUser {
  name: string;
  identifier: string;
}
export type Badge = 'موثّق بزيارة' | 'مميز' | 'جديد' | null;

export interface MyListing extends Listing {
  status: 'published' | 'paused';
}

export interface Listing {
  id: string;
  type: ListingType;
  activity: string;
  title: string;
  titleEn?: string;
  description?: string;
  photos?: string[];
  area: string;
  city: string;
  sizeM2: number;
  features: string[];
  monthlyRent: number;
  depositMonths: number;
  commission: number;
  score: number;
  badge: Badge;
  verifiedAt: string | null;
  coords: { x: number; y: number };
  ownerName?: string;
}

export const ACTIVITIES = [
  'كافيه ومطعم',
  'ملابس ومعرض',
  'صالون وبوتيك',
  'ورشة ومخزن',
  'جراج عربية',
] as const;

export const LISTINGS: Listing[] = [
  {
    id: 's1',
    titleEn: 'Glass-front café with outdoor seating in the First District',
    coords: { x: 38, y: 30 },
    type: 'shop',
    activity: 'كافيه ومطعم',
    title: 'كافيه بواجهة زجاج وأوت دور في الحي الأول',
    area: 'الحي الأول',
    city: '6 أكتوبر',
    sizeM2: 85,
    features: ['أوت دور', 'واجهة زجاج'],
    monthlyRent: 18000,
    depositMonths: 2,
    commission: 9000,
    score: 8.7,
    badge: 'موثّق بزيارة',
    verifiedAt: 'يناير 2026',
  },
  {
    id: 's2',
    titleEn: 'Clothing shop on a busy commercial street',
    coords: { x: 30, y: 46 },
    type: 'shop',
    activity: 'ملابس ومعرض',
    title: 'محل ملابس على شارع تجاري حيوي',
    area: 'الحي الثاني',
    city: '6 أكتوبر',
    sizeM2: 120,
    features: ['دور أرضي', 'يافطة كبيرة'],
    monthlyRent: 25000,
    depositMonths: 2,
    commission: 12500,
    score: 9.1,
    badge: 'مميز',
    verifiedAt: null,
  },
  {
    id: 's3',
    titleEn: 'Women’s boutique in a small mall in the Sixth District',
    coords: { x: 47, y: 38 },
    type: 'shop',
    activity: 'صالون وبوتيك',
    title: 'بوتيك نسائي في مول صغير بالحي السادس',
    area: 'الحي السادس',
    city: '6 أكتوبر',
    sizeM2: 45,
    features: ['تشطيب جاهز', 'قريب من مدخل المول'],
    monthlyRent: 9500,
    depositMonths: 1,
    commission: 4750,
    score: 8.2,
    badge: null,
    verifiedAt: null,
  },
  {
    id: 's4',
    titleEn: 'Restaurant with an outdoor terrace on a main square',
    coords: { x: 56, y: 25 },
    type: 'shop',
    activity: 'كافيه ومطعم',
    title: 'مطعم بتراس خارجي على ميدان رئيسي',
    area: 'الحي الثامن',
    city: '6 أكتوبر',
    sizeM2: 160,
    features: ['تراس خارجي', 'مطبخ مجهز'],
    monthlyRent: 40000,
    depositMonths: 3,
    commission: 20000,
    score: 9.4,
    badge: 'موثّق بزيارة',
    verifiedAt: 'فبراير 2026',
  },
  {
    id: 's5',
    titleEn: 'Craft workshop with a loading door on a side street',
    coords: { x: 22, y: 60 },
    type: 'shop',
    activity: 'ورشة ومخزن',
    title: 'ورشة حرفية بباب تحميل وعلى شارع جانبي',
    area: 'المنطقة الصناعية',
    city: '6 أكتوبر',
    sizeM2: 200,
    features: ['باب تحميل', 'سقف مرتفع'],
    monthlyRent: 15000,
    depositMonths: 2,
    commission: 7500,
    score: 7.9,
    badge: null,
    verifiedAt: null,
  },
  {
    id: 's6',
    titleEn: 'Clothing showroom with a wide frontage in a mall',
    coords: { x: 63, y: 47 },
    type: 'shop',
    activity: 'ملابس ومعرض',
    title: 'معرض ملابس بواجهة عريضة في مركز تجاري',
    area: 'الحي الثالث',
    city: '6 أكتوبر',
    sizeM2: 70,
    features: ['واجهة عريضة', 'حركة مرور عالية'],
    monthlyRent: 13500,
    depositMonths: 1,
    commission: 6750,
    score: 8.5,
    badge: 'مميز',
    verifiedAt: null,
  },
  {
    id: 'g1',
    titleEn: 'Private single-car garage near the gate',
    coords: { x: 72, y: 29 },
    type: 'garage',
    activity: 'جراج عربية',
    title: 'جراج خاص بعربية واحدة قرب البوابة',
    area: 'الحي الأول',
    city: 'الشيخ زايد',
    sizeM2: 18,
    features: ['باب صاج', 'قريب من البوابة'],
    monthlyRent: 3500,
    depositMonths: 1,
    commission: 1750,
    score: 8.0,
    badge: null,
    verifiedAt: null,
  },
  {
    id: 'g2',
    titleEn: 'Double garage with a roller shutter in Al-Bustan',
    coords: { x: 81, y: 41 },
    type: 'garage',
    activity: 'جراج عربية',
    title: 'جراج مزدوج برولر شاتر في حي البستان',
    area: 'البستان',
    city: 'الشيخ زايد',
    sizeM2: 36,
    features: ['رولر شاتر', 'عربيّتين'],
    monthlyRent: 7000,
    depositMonths: 2,
    commission: 3500,
    score: 8.8,
    badge: 'موثّق بزيارة',
    verifiedAt: 'مارس 2026',
  },
  {
    id: 'g3',
    titleEn: 'Workshop garage with double height in the Ninth District',
    coords: { x: 68, y: 56 },
    type: 'garage',
    activity: 'ورشة ومخزن',
    title: 'جراج ورشة بارتفاع مضاعف في الحي التاسع',
    area: 'الحي التاسع',
    city: 'الشيخ زايد',
    sizeM2: 60,
    features: ['ارتفاع مضاعف', 'أرضية خرسانية'],
    monthlyRent: 12000,
    depositMonths: 2,
    commission: 6000,
    score: 8.4,
    badge: 'مميز',
    verifiedAt: null,
  },
  {
    id: 'g4',
    titleEn: 'Covered parking on Teseen Street',
    coords: { x: 87, y: 65 },
    type: 'garage',
    activity: 'جراج عربية',
    title: 'باركينج مغطى على شارع التسعين',
    area: 'التجمع الخامس الشمالي',
    city: 'التجمع الخامس',
    sizeM2: 25,
    features: ['مغطى', 'على شارع رئيسي'],
    monthlyRent: 5500,
    depositMonths: 1,
    commission: 2750,
    score: 7.8,
    badge: null,
    verifiedAt: null,
  },
  {
    id: 'g5',
    titleEn: 'Garage under a residential building in Nasr City',
    coords: { x: 77, y: 76 },
    type: 'garage',
    activity: 'جراج عربية',
    title: 'جراج تحت عمارة سكنية في مدينة نصر',
    area: 'الحي السابع',
    city: 'مدينة نصر',
    sizeM2: 20,
    features: ['تحت عمارة', 'باب بريموت'],
    monthlyRent: 4500,
    depositMonths: 1,
    commission: 2250,
    score: 8.1,
    badge: null,
    verifiedAt: null,
  },
  {
    id: 'g6',
    titleEn: 'Large store-garage in Maadi near the highway',
    coords: { x: 15, y: 79 },
    type: 'garage',
    activity: 'ورشة ومخزن',
    title: 'مخزن بجراج كبير في المعادي قرب الطريق',
    area: 'طريق الأوتوستراد',
    city: 'المعادي',
    sizeM2: 90,
    features: ['باب تحميل', 'قريب من الطريق'],
    monthlyRent: 16500,
    depositMonths: 2,
    commission: 8250,
    score: 8.9,
    badge: 'موثّق بزيارة',
    verifiedAt: 'أبريل 2026',
  },
];

export function firstPayment(listing: Listing): number {
  return listing.monthlyRent + listing.depositMonths * listing.monthlyRent + listing.commission;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}
