export type PaymentPurpose = 'commission' | 'subscription' | 'featured';
export type PaymentMethod = 'instapay' | 'wallet' | 'card';
export type PaymentStatus = 'pending' | 'confirmed' | 'rejected';

export interface PaymentRecord {
  id: string;
  purpose: PaymentPurpose;
  label: string;
  amount: number;
  method: PaymentMethod;
  receiptName: string;
  status: PaymentStatus;
  ts: number;
  listingId?: string;
  offerId?: string;
  plan?: PlanKey;
}

export type PlanKey = 'free' | 'premium' | 'pro';

export interface PlanInfo {
  key: PlanKey;
  name: string;
  nameEn: string;
  price: number;
  features: string[];
  featuresEn: string[];
}

export const PLANS: PlanInfo[] = [
  {
    key: 'free',
    name: 'مجاني',
    nameEn: 'Free',
    price: 0,
    features: ['إعلان واحد منشور', 'استقبال عروض ومعاينات', 'لوحة مالك أساسية'],
    featuresEn: ['One published listing', 'Receive offers and viewings', 'Basic owner dashboard'],
  },
  {
    key: 'premium',
    name: 'مميز',
    nameEn: 'Premium',
    price: 299,
    features: ['إعلانات غير محدودة', 'شارة «مميز» على إعلاناتك', 'ظهور أولوية في النتائج'],
    featuresEn: ['Unlimited listings', 'Featured badge on your listings', 'Priority placement in results'],
  },
  {
    key: 'pro',
    name: 'احترافي',
    nameEn: 'Pro',
    price: 599,
    features: ['كل مزايا الخطة المميزة', 'إحصائيات متقدمة', 'دعم أولوية على مدار الساعة'],
    featuresEn: ['All Premium benefits', 'Advanced analytics', '24/7 priority support'],
  },
];

export const FEATURED_PRICE = 99;
export const FEATURED_DAYS = 7;

export function commissionFor(agreedRent: number): number {
  return Math.round(agreedRent * 0.5);
}

export type NotificationKind =
  | 'offer'
  | 'chat'
  | 'viewing'
  | 'payment-due'
  | 'verification'
  | 'report'
  | 'payment';

export type NotificationTarget = 'offers' | 'messages' | 'dashboard' | 'verification' | 'payments' | 'admin';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  ts: number;
  read: boolean;
  target: NotificationTarget;
  threadId?: string;
}
