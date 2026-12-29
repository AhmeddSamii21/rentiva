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
    photos: ['https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1453614512568-c4024d13c247?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1200&q=80'],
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
    photos: ['https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80'],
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
    photos: ['https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1200&q=80'],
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
    photos: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80'],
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
    photos: ['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1694885169342-909981fb408a?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1772305336606-989a457ffbae?auto=format&fit=crop&w=1200&q=80'],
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
    photos: ['https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80'],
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
    photos: ['https://images.unsplash.com/photo-1548343361-02248be15911?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1632019187655-872b82fdd275?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1604063165585-e17e9c3c3f0b?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1694885171249-b17cbaf9beb5?auto=format&fit=crop&w=1200&q=80'],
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
    photos: ['https://images.unsplash.com/photo-1758448721043-2cc4eba0e483?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1758448721161-7b3df5ec04b3?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1596982093901-eb285922c89f?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1771931108437-7be483b48043?auto=format&fit=crop&w=1200&q=80'],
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
    photos: ['https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1771530789155-b1f03fbf82b5?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1772300704502-410f0fbd43bb?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1644079446600-219068676743?auto=format&fit=crop&w=1200&q=80'],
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
    photos: ['https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1620726068483-d4d53738ba48?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1545179605-1296651e9d43?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1578859695220-856a4f5edd39?auto=format&fit=crop&w=1200&q=80'],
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
    photos: ['https://images.unsplash.com/photo-1772171386004-9417a5b10392?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1642802434537-ace4629fcade?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1570003002183-382712de0b47?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1727238451791-af16e7f7999b?auto=format&fit=crop&w=1200&q=80'],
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
    photos: ['https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1771531072574-af6ed6b954c0?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1772306814076-ff65f53ac438?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1777026321659-64941fb943dd?auto=format&fit=crop&w=1200&q=80'],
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

/** True only for the built-in demo listings; user-created ones (mine-*, approved-*) are not demo. */
export function isDemoListingId(id: string): boolean {
  return LISTINGS.some((l) => l.id === id);
}

export function firstPayment(listing: Listing): number {
  return listing.monthlyRent + listing.depositMonths * listing.monthlyRent + listing.commission;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}
