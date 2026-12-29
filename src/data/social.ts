export interface ChatMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
  ts: number;
}

export interface ChatThread {
  id: string;
  listingId: string;
  listingTitle: string;
  counterpartName: string;
  messages: ChatMessage[];
  unread: boolean;
}

export interface Verification {
  name: string;
  role: 'owner' | 'tenant';
  maskedId: string;
  status: 'pending' | 'verified';
  submittedAt: string;
}

export interface Review {
  id: string;
  listingId: string;
  name: string;
  stars: number;
  text: string;
  dateLabel: string;
}

export interface Report {
  id: string;
  listingId: string;
  reason: string;
  note: string;
  ts: number;
}

const PRICE_REPLIES = [
  'السعر المعلن هو النهائي تقريباً، بس ممكن نتكلم لو المدة أطول.',
  'الإيجار شامل الصيانة الأساسية، والتأمين بيتحدد حسب عدد الشهور اللي هتتفقوا عليها.',
  'السعر قابل للتفاوض البسيط، ابعت عرضك من زر «قدّم عرض سعر» وهنرد عليك.',
];

const VISIT_REPLIES = [
  'تمام، تقدر تيجي تعاين في أي وقت يناسبك من ١٠ الصبح لحد ٦ بالليل.',
  'المعاينة متاحة كل يوم. أكدلي الميعاد اللي يناسبك وأنا أكون هناك.',
  'أهلاً بيك، المعاينة على الطبيعة هتوضحلك كل التفاصيل.',
];

const AVAILABLE_REPLIES = [
  'أيوه، المكان لسه متاح. تحب تحجز معاينة؟',
  'متاح دلوقتي. ابعتلي الميعاد المناسب للمعاينة.',
  'لسه متاح، ولو مناسب ليك نقدر نتكلم في التفاصيل.',
];

const DEFAULT_REPLIES = [
  'تمام، وصلتني رسالتك. لو عندك أي سؤال تاني أنا معاك.',
  'شكراً لتواصلك. المكان متاح للمعاينة، وبرضو تقدر تقدم عرض سعر.',
  'ماشي، نتفق على المعاينة وبعدين نكمل باقي التفاصيل.',
];

const PRICE_REPLIES_EN = [
  'The listed price is roughly final, but we can talk if the term is longer.',
  'Basic maintenance is included, and the deposit depends on the agreed months.',
  'The price is slightly negotiable — send your offer with "Make an offer" and we will reply.',
];

const VISIT_REPLIES_EN = [
  'Sure, you can come view it any time that suits you, from 10 AM to 6 PM.',
  'Viewings are available every day. Confirm a time that suits you and I will be there.',
  'Welcome — seeing it in person will clarify all the details.',
];

const AVAILABLE_REPLIES_EN = [
  'Yes, the place is still available. Would you like to book a viewing?',
  'It is available now. Send me a suitable viewing time.',
  'Still available — if it suits you we can discuss the details.',
];

const DEFAULT_REPLIES_EN = [
  'Thanks, I received your message. Happy to answer any other question.',
  'Thank you for reaching out. The place is available for viewing, and you can also make an offer.',
  'OK, let us agree on a viewing and then work out the rest of the details.',
];

export function simulatedReply(text: string, turn: number, lang: 'ar' | 'en' = 'ar'): string {
  const en = lang === 'en';
  const pick = (pool: string[]) => pool[Math.abs(turn) % pool.length];
  if (/سعر|إيجار|كام|خصم|عرض|price|rent|discount|offer/i.test(text)) return pick(en ? PRICE_REPLIES_EN : PRICE_REPLIES);
  if (/معاينة|ازور|أزور|ميعاد|امتى|إمتى|visit|viewing|when/i.test(text)) return pick(en ? VISIT_REPLIES_EN : VISIT_REPLIES);
  if (/متاح|متوفر|لسه|موجود|available/i.test(text)) return pick(en ? AVAILABLE_REPLIES_EN : AVAILABLE_REPLIES);
  return pick(en ? DEFAULT_REPLIES_EN : DEFAULT_REPLIES);
}

/** Detects phone-number-like sequences and masks them. Returns the cleaned text + whether a number was found. */
export function maskPhoneNumbers(text: string): { text: string; found: boolean } {
  const pattern = /\+?[\d٠-٩۰-۹][\d٠-٩۰-۹\s-]{7,}[\d٠-٩۰-۹]/g;
  let found = false;
  const cleaned = text.replace(pattern, (match) => {
    const digits = match.replace(/[^\d٠-٩۰-۹]/g, '');
    if (digits.length >= 9) {
      found = true;
      return '•••';
    }
    return match;
  });
  return { text: cleaned, found };
}

const REVIEW_NAMES = ['أحمد م.', 'سارة ع.', 'محمود خ.', 'نورهان س.', 'كريم ت.', 'هبة ر.'];
const REVIEW_TEXTS = [
  'المكان زي ما هو في الصور بالظبط، والتعامل راقي ومحترم.',
  'الموقع ممتاز وحركة الشارع قوية، مناسب جداً لنشاطي.',
  'التشطيب جاهز وكل حاجة شغالة، أنصح بيه.',
  'المعاينة كانت سريعة وصاحب المكان متعاون جداً.',
  'المساحة مريحة والسعر مناسب للمنطقة.',
];

export function seedReviews(listingId: string, lang: 'ar' | 'en' = 'ar'): Review[] {
  if (lang === 'en') {
    const namesEn = ['Ahmed M.', 'Sarah A.', 'Mahmoud K.', 'Nourhan S.', 'Karim T.', 'Heba R.'];
    const textsEn = [
      'Exactly as in the photos, and very professional dealing.',
      'Excellent location with strong street traffic — perfect for my business.',
      'Ready finishing and everything works. Recommended.',
      'The viewing was quick and the owner very cooperative.',
      'Comfortable space and a fair price for the area.',
    ];
    const monthsEn = ['November 2026', 'October 2026', 'December 2026'];
    let nEn = 0;
    for (let i = 0; i < listingId.length; i += 1) nEn += listingId.charCodeAt(i) * (i + 2);
    const countEn = 2 + (nEn % 2);
    return Array.from({ length: countEn }, (_, i) => ({
      id: `seed-${listingId}-${i}`,
      listingId,
      name: namesEn[(nEn + i * 2) % namesEn.length],
      stars: 4 + ((nEn + i) % 2),
      text: textsEn[(nEn + i * 3) % textsEn.length],
      dateLabel: monthsEn[(nEn + i) % 3],
    }));
  }
  let n = 0;
  for (let i = 0; i < listingId.length; i += 1) n += listingId.charCodeAt(i) * (i + 2);
  const count = 2 + (n % 2);
  return Array.from({ length: count }, (_, i) => {
    const idx = (n + i * 3) % REVIEW_TEXTS.length;
    return {
      id: `seed-${listingId}-${i}`,
      listingId,
      name: REVIEW_NAMES[(n + i * 2) % REVIEW_NAMES.length],
      stars: 4 + ((n + i) % 2),
      text: REVIEW_TEXTS[idx],
      dateLabel: ['نوفمبر 2026', 'أكتوبر 2026', 'ديسمبر 2026'][(n + i) % 3],
    };
  });
}

export function averageStars(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  return Math.round((reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length) * 10) / 10;
}

export function formatChatTime(ts: number, lang: 'ar' | 'en' = 'ar'): string {
  const date = new Date(ts);
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const suffix = lang === 'en' ? (hours >= 12 ? 'PM' : 'AM') : hours >= 12 ? 'م' : 'ص';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes} ${suffix}`;
}

export function formatChatDate(ts: number): string {
  const date = new Date(ts);
  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}
