import { createContext, useContext } from 'react';

export type Lang = 'ar' | 'en';

export const LANG_KEY = 'rentiva-lang';

export function loadLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

type Dict = Record<string, { ar: string; en: string }>;

export const DICT: Dict = {
  tabAll: { ar: 'الكل', en: 'All' },
  tabShops: { ar: 'محلات', en: 'Shops' },
  tabGarages: { ar: 'جراجات', en: 'Garages' },
  listYourPlace: { ar: 'اعرض مكانك', en: 'List your place' },
  profile: { ar: 'الحساب الشخصي', en: 'Profile' },
  menu: { ar: 'القائمة', en: 'Menu' },
  darkOn: { ar: 'التبديل إلى الوضع الليلي', en: 'Switch to dark mode' },
  darkOff: { ar: 'التبديل إلى الوضع الفاتح', en: 'Switch to light mode' },
  notifications: { ar: 'الإشعارات', en: 'Notifications' },
  languageCurrency: { ar: 'اللغة والعملة', en: 'Language & currency' },
  helpCenter: { ar: 'مركز المساعدة', en: 'Help Center' },
  inviteOwner: { ar: 'ادعُ مالك', en: 'Invite a landlord' },
  myAlerts: { ar: 'تنبيهاتي', en: 'My alerts' },
  favorites: { ar: 'المفضلة', en: 'Favorites' },
  myOffers: { ar: 'عروضي', en: 'My offers' },
  myMessages: { ar: 'رسايلي', en: 'Messages' },
  verifyAccount: { ar: 'توثيق الحساب', en: 'Verify account' },
  verified: { ar: 'موثّق', en: 'Verified' },
  ownerDashboard: { ar: 'لوحة المالك', en: 'Owner dashboard' },
  payments: { ar: 'المدفوعات', en: 'Payments' },
  ownerPlans: { ar: 'خطط الملاك', en: 'Owner plans' },
  adminPanel: { ar: 'لوحة الأدمن', en: 'Admin panel' },
  compare: { ar: 'قارن', en: 'Compare' },
  myInvoices: { ar: 'فواتيري', en: 'My invoices' },
  myProfile: { ar: 'ملفي', en: 'My profile' },
  aboutRentiva: { ar: 'عن رينتيفا', en: 'About Rentiva' },
  installApp: { ar: 'ثبّت التطبيق', en: 'Install app' },
  login: { ar: 'تسجيل الدخول', en: 'Log in' },
  logout: { ar: 'تسجيل الخروج', en: 'Log out' },
  homeSearchLabel: { ar: 'فين؟', en: 'Where?' },
  homeSearchPlaceholder: { ar: 'دوّر على منطقة', en: 'Search an area' },
  homeSearchPlaceholderShort: { ar: 'منطقة؟', en: 'Area?' },
  searchTypeLabel: { ar: 'النوع والنشاط', en: 'Type & activity' },
  searchTypeText: { ar: 'محل كافيه، جراج ورشة', en: 'Café shop, garage workshop' },
  searchTypeTextShort: { ar: 'محل أو جراج', en: 'Shop or garage' },
  budget: { ar: 'الميزانية', en: 'Budget' },
  budgetText: { ar: 'الإيجار الشهري', en: 'Monthly rent' },
  budgetTextShort: { ar: 'شهرياً', en: 'Monthly' },
  search: { ar: 'ابحث', en: 'Search' },
  railActivities: { ar: 'ابدأ بنشاطك', en: 'Start with your activity' },
  railShopsOct: { ar: 'محلات قريبة منك في 6 أكتوبر', en: 'Shops near you in 6th of October' },
  railGaragesZayed: { ar: 'جراجات في الشيخ زايد', en: 'Garages in Sheikh Zayed' },
  previous: { ar: 'السابق', en: 'Previous' },
  next: { ar: 'التالي', en: 'Next' },
  noPlaces: { ar: 'مفيش أماكن مطابقة دلوقتي', en: 'No matching places right now' },
  addFavorite: { ar: 'إضافة إلى المفضلة', en: 'Add to favorites' },
  removeFavorite: { ar: 'إزالة من المفضلة', en: 'Remove from favorites' },
  perMonth: { ar: '/ شهر', en: '/ month' },
  firstPayment: { ar: 'أول دفعة', en: 'First payment' },
  featured: { ar: 'مميز', en: 'Featured' },
  newBadge: { ar: 'جديد', en: 'New' },
  verifiedVisit: { ar: 'موثّق بزيارة', en: 'Visit verified' },
  qualityScore: { ar: 'درجة المكان', en: 'Place score' },
  share: { ar: 'مشاركة', en: 'Share' },
  save: { ar: 'حفظ', en: 'Save' },
  report: { ar: 'بلّغ', en: 'Report' },
  reportListing: { ar: 'بلّغ عن الإعلان', en: 'Report this listing' },
  back: { ar: 'رجوع', en: 'Back' },
  bookViewing: { ar: 'احجز معاينة', en: 'Book a viewing' },
  makeOffer: { ar: 'قدّم عرض سعر', en: 'Make an offer' },
  contactOwner: { ar: 'تواصل مع المالك', en: 'Message the owner' },
  verifiedHost: { ar: 'مالك موثّق', en: 'Verified host' },
  specs: { ar: 'المواصفات', en: 'Specifications' },
  locationScore: { ar: 'درجة الموقع', en: 'Location score' },
  sampleContract: { ar: 'عقد نموذجي', en: 'Sample contract' },
  handoverList: { ar: 'قائمة الاستلام', en: 'Handover checklist' },
  reviews: { ar: 'التقييمات', en: 'Reviews' },
  similarPlaces: { ar: 'أماكن مشابهة', en: 'Similar places' },
  showMore: { ar: 'عرض المزيد', en: 'Show more' },
  showLess: { ar: 'عرض أقل', en: 'Show less' },
  currency: { ar: 'ج', en: 'EGP' },
  inCompare: { ar: 'في المقارنة', en: 'In compare' },
  addCompare: { ar: 'إضافة للمقارنة', en: 'Add to compare' },
  removeCompare: { ar: 'إزالة من المقارنة', en: 'Remove from compare' },
  previousPhoto: { ar: 'الصورة السابقة', en: 'Previous photo' },
  nextPhoto: { ar: 'الصورة التالية', en: 'Next photo' },
  navExplore: { ar: 'استكشف', en: 'Explore' },
  navAccount: { ar: 'الحساب', en: 'Account' },
  footerSupport: { ar: 'الدعم', en: 'Support' },
  footerOwners: { ar: 'الملاك', en: 'Owners' },
  footerCompany: { ar: 'رينتيفا', en: 'Rentiva' },
  footerHelp: { ar: 'مركز المساعدة', en: 'Help Center' },
  footerCancel: { ar: 'الإلغاء والاسترداد', en: 'Cancellation & refunds' },
  footerReportIssue: { ar: 'الإبلاغ عن مشكلة', en: 'Report a problem' },
  footerListPlace: { ar: 'اعرض مكانك', en: 'List your place' },
  footerOwnerResources: { ar: 'موارد الملاك', en: 'Owner resources' },
  footerDashboard: { ar: 'لوحة المالك', en: 'Owner dashboard' },
  footerAbout: { ar: 'من نحن', en: 'About us' },
  footerJobs: { ar: 'الوظائف', en: 'Jobs' },
  footerNews: { ar: 'الأخبار', en: 'News' },
  footerPrivacy: { ar: 'الخصوصية', en: 'Privacy' },
  footerTerms: { ar: 'الشروط', en: 'Terms' },
  arabicEgypt: { ar: 'العربية (مصر)', en: 'English (Egypt)' },
  demoFooter: {
    ar: 'رينتيفا — بيانات تجريبية للعرض فقط، وليست بيانات حقيقية ولا يُعتد بها في أي تعاقد.',
    en: 'Rentiva — demo data for display only, not real data and not binding for any contract.',
  },
  loginTitle: { ar: 'تسجيل الدخول أو إنشاء حساب', en: 'Log in or sign up' },
  loginField: { ar: 'رقم الموبايل أو الإيميل', en: 'Mobile number or email' },
  continueBtn: { ar: 'متابعة', en: 'Continue' },
  googleLogin: { ar: 'المتابعة باستخدام جوجل', en: 'Continue with Google' },
  appleLogin: { ar: 'المتابعة باستخدام آبل', en: 'Continue with Apple' },
  close: { ar: 'إغلاق', en: 'Close' },
  welcomeToast: { ar: 'أهلاً بيك في رينتيفا', en: 'Welcome to Rentiva' },
  resultsAvailable: { ar: 'مكان متاح', en: 'places available' },
  sortBy: { ar: 'الترتيب:', en: 'Sort:' },
  sortRelevant: { ar: 'الأنسب', en: 'Best match' },
  sortCheapest: { ar: 'الأرخص', en: 'Cheapest' },
  sortExpensive: { ar: 'الأغلى', en: 'Most expensive' },
  sortLargest: { ar: 'الأكبر مساحة', en: 'Largest' },
  map: { ar: 'الخريطة', en: 'Map' },
  filters: { ar: 'الفلاتر', en: 'Filters' },
  saveSearchAlert: { ar: 'حفظ البحث ده كتنبيه', en: 'Save this search as an alert' },
  noMatching: { ar: 'مفيش أماكن مطابقة', en: 'No matching places' },
  clearFilters: { ar: 'امسح الفلاتر', en: 'Clear filters' },
  allAreas: { ar: 'كل المناطق', en: 'All areas' },
  anyBudget: { ar: 'أي ميزانية', en: 'Any budget' },
  monthlyRent: { ar: 'الإيجار الشهري', en: 'Monthly rent' },
  deposit: { ar: 'التأمين', en: 'Deposit' },
  commission: { ar: 'العمولة', en: 'Commission' },
  viewingDay: { ar: 'يوم المعاينة', en: 'Viewing day' },
  viewingTime: { ar: 'ميعاد المعاينة', en: 'Viewing time' },
  pickDayFirst: { ar: 'اختر يوم المعاينة من التقويم الأول', en: 'Pick a viewing day first' },
  pickTimeFirst: { ar: 'اختر ميعاد المعاينة الأول', en: 'Pick a viewing time first' },
  bookedMsg: { ar: 'اتحجزت معاينتك', en: 'Viewing booked' },
  cancelBooking: { ar: 'إلغاء الحجز', en: 'Cancel booking' },
  showAllPhotos: { ar: 'عرض كل الصور', en: 'Show all photos' },
  lastVisit: { ar: 'آخر زيارة', en: 'Last visit' },
  priceHistory: { ar: 'تاريخ السعر', en: 'Price history' },
};

interface LangContextValue {
  lang: Lang;
  t: (key: string) => string;
  setLang: (lang: Lang) => void;
}

export const LangContext = createContext<LangContextValue>({
  lang: 'ar',
  t: (key: string) => DICT[key]?.ar ?? key,
  setLang: () => {},
});

export function useLang(): LangContextValue {
  return useContext(LangContext);
}

export const FEATURE_EN: Record<string, string> = {
  'أوت دور': 'Outdoor seating',
  'واجهة زجاج': 'Glass frontage',
  'دور أرضي': 'Ground floor',
  'يافطة كبيرة': 'Large sign',
  'تشطيب جاهز': 'Ready finishing',
  'تشطيب كامل': 'Full finishing',
  'تراس خارجي': 'Outdoor terrace',
  'مطبخ مجهز': 'Equipped kitchen',
  'باب تحميل': 'Loading door',
  'سقف مرتفع': 'High ceiling',
  'واجهة عريضة': 'Wide frontage',
  'حركة مرور عالية': 'High traffic',
  'باب صاج': 'Steel door',
  'قريب من البوابة': 'Near the gate',
  'رولر شاتر': 'Roller shutter',
  'عربيّتين': 'Two cars',
  'ارتفاع مضاعف': 'Double height',
  'أرضية خرسانية': 'Concrete floor',
  'مغطى': 'Covered',
  'على شارع رئيسي': 'On a main street',
  'تحت عمارة': 'Under a building',
  'باب بريموت': 'Remote-controlled door',
  'قريب من الطريق': 'Near the highway',
  'كاميرات': 'Cameras',
  'دخول 24 ساعة': '24h access',
};

export function translateFeature(feature: string, lang: Lang): string {
  return lang === 'en' ? (FEATURE_EN[feature] ?? feature) : feature;
}

export function formatMoney(value: number, lang: Lang): string {
  const formatted = value.toLocaleString('en-US');
  return lang === 'en' ? `EGP ${formatted}` : `${formatted} ج`;
}

const PLACE_EN: Record<string, string> = {
  '6 أكتوبر': '6th of October',
  'الشيخ زايد': 'Sheikh Zayed',
  'التجمع الخامس': 'Fifth Settlement',
  'التجمع الخامس الشمالي': 'North Fifth Settlement',
  'مدينة نصر': 'Nasr City',
  'المعادي': 'Maadi',
  'الرحاب': 'Rehab City',
  'الحي الأول': 'First District',
  'الحي الثاني': 'Second District',
  'الحي الثالث': 'Third District',
  'الحي السادس': 'Sixth District',
  'الحي السابع': 'Seventh District',
  'الحي الثامن': 'Eighth District',
  'الحي التاسع': 'Ninth District',
  'المنطقة الصناعية': 'Industrial Zone',
  'البستان': 'Al-Bustan',
  'طريق الأوتوستراد': 'Autostrad Road',
};

export function placeName(name: string): string {
  return PLACE_EN[name] ?? name;
}

export function placeNameFor(name: string, lang: Lang): string {
  return lang === 'en' ? placeName(name) : name;
}

/** "area، city" but never repeats the city when the district is empty or equal to it. */
export function placeLabelFor(place: { area: string; city: string }, lang: Lang): string {
  const area = (place.area ?? '').trim();
  const city = (place.city ?? '').trim();
  const areaShown = area && area !== city ? placeNameFor(area, lang) : '';
  const cityShown = city ? placeNameFor(city, lang) : '';
  if (areaShown && cityShown) return lang === 'en' ? `${areaShown}, ${cityShown}` : `${areaShown}، ${cityShown}`;
  return cityShown || areaShown;
}

const MONTH_EN: Record<string, string> = {
  'يناير': 'January',
  'فبراير': 'February',
  'مارس': 'March',
  'أبريل': 'April',
  'مايو': 'May',
  'يونيو': 'June',
  'يوليو': 'July',
  'أغسطس': 'August',
  'سبتمبر': 'September',
  'أكتوبر': 'October',
  'نوفمبر': 'November',
  'ديسمبر': 'December',
};

export function translateVerifiedAt(value: string | null | undefined, lang: Lang): string {
  if (!value) return '';
  if (lang !== 'en') return value;
  return value.replace(/[\u0600-\u06FF]+/g, (m) => MONTH_EN[m] ?? m);
}

const ACTIVITY_EN: Record<string, string> = {
  'كافيه ومطعم': 'Café & restaurant',
  'ملابس ومعرض': 'Clothing & showroom',
  'صالون وبوتيك': 'Salon & boutique',
  'ورشة ومخزن': 'Workshop & storage',
  'جراج عربية': 'Car garage',
};

export function activityName(activity: string, lang: Lang): string {
  return lang === 'en' ? (ACTIVITY_EN[activity] ?? activity) : activity;
}
