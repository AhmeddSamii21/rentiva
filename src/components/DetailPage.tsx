import { useEffect, useRef, useState } from 'react';
import { LISTINGS, firstPayment, formatNumber, isDemoListingId, type Listing } from '../data/listings';
import ListingArt from './ListingArt';
import { placeLabelFor, placeName } from '../data/i18n';
import Rail from './Rail';
import ListingCard from './ListingCard';
import BookingCard from './BookingCard';
import FeasibilityCalculator from './FeasibilityCalculator';
import OfferModal from './OfferModal';
import HandoverChecklist from './HandoverChecklist';
import ReportModal from './ReportModal';
import ReviewsSection from './ReviewsSection';
import PriceHistory from './PriceHistory';
import { translateFeature, useLang } from '../data/i18n';
import { COMPARE_EVENT, loadCompareIds, toggleCompareId } from '../data/compare';
import { shareOrCopy } from '../data/share';
import type { DemoUser } from '../data/listings';

interface Props {
  listing: Listing;
  favourite: boolean;
  favourites: string[];
  onToggleFavourite: (id: string) => void;
  onBack: () => void;
  onOpen: (listing: Listing) => void;
  user: DemoUser | null;
  onRequireLogin: (afterLogin: () => void) => void;
  onSendOffer: (listing: Listing, amount: number, message: string) => void;
  onOpenContract: (listing: Listing) => void;
  allListings?: Listing[];
  onOpenChat: (listing: Listing, counterpartName: string) => void;
  canReview: boolean;
  onViewingBooked: (listing: Listing) => void;
  onReportReceived: (listing: Listing) => void;
}

function hashOf(text: string): number {
  let n = 0;
  for (let i = 0; i < text.length; i += 1) n += text.charCodeAt(i) * (i + 1);
  return n;
}

function clampPercent(value: number): number {
  return Math.max(5, Math.min(98, Math.round(value)));
}

const OWNER_NAMES = ['أحمد سامي', 'منى خالد', 'كريم عادل', 'سارة محمود', 'عمرو فاروق', 'هبة مصطفى'];
const OWNER_NAMES_EN = ['Ahmed Samy', 'Mona Khaled', 'Karim Adel', 'Sarah Mahmoud', 'Amr Farouk', 'Heba Mostafa'];

/* Small inline stroke icons (24px) */
function SpecIcon({ name }: { name: string }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    viewBox: '0 0 24 24',
    width: 22,
    height: 22,
    'aria-hidden': true,
  } as const;
  switch (name) {
    case 'ruler':
      return <svg {...common}><path d="M3 17L17 3l4 4L7 21l-4-4ZM8.5 12.5l1.8 1.8M12 9l1.8 1.8M15.5 5.5L17.3 7.3" /></svg>;
    case 'door':
      return <svg {...common}><path d="M5 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17M3 21h18M12 12h.01" /></svg>;
    case 'up':
      return <svg {...common}><path d="M12 20V5M6 11l6-6 6 6M4 21h16" /></svg>;
    case 'camera':
      return <svg {...common}><path d="M4 8h3l2-2.5h6L17 8h3v11H4V8ZM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" /></svg>;
    case 'shield':
      return <svg {...common}><path d="M12 3l7 2.5V11c0 4.8-3 7.8-7 10-4-2.2-7-5.2-7-10V5.5L12 3ZM9 11.5l2.2 2.2L15.5 9" /></svg>;
    case 'clock':
      return <svg {...common}><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></svg>;
    case 'bolt':
      return <svg {...common}><path d="M13 2L4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z" /></svg>;
    case 'sun':
      return <svg {...common}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5" /></svg>;
    case 'truck':
      return <svg {...common}><path d="M2.5 6h12v10h-12zM14.5 10h4l3 3v3h-7zM6 19a1.8 1.8 0 1 0 0-.01M17.5 19a1.8 1.8 0 1 0 0-.01" /></svg>;
    case 'pin':
      return <svg {...common}><path d="M12 21s7-5.8 7-11a7 7 0 1 0-14 0c0 5.2 7 11 7 11Z" /><circle cx="12" cy="10" r="2.8" /></svg>;
    case 'key':
      return <svg {...common}><circle cx="8" cy="15" r="4.5" /><path d="M11 12l8.5-8.5M17 6l3 3M14.5 8.5l2.5 2.5" /></svg>;
    case 'layers':
      return <svg {...common}><path d="M12 3l9 4.5-9 4.5-9-4.5L12 3ZM3 12.5l9 4.5 9-4.5M3 17l9 4.5 9-4.5" /></svg>;
    default:
      return <svg {...common}><path d="M4 12.5l5 5L20 6.5" /></svg>;
  }
}

interface Derived {
  frontageOrDoor: string;
  finishing: string;
  ceilingHeight: string;
  specs: { icon: string; label: string; value: string }[];
  highlights: { icon: string; title: string; sub: string }[];
  locationScores: { label: string; value: number }[];
  ownerName: string;
  ownerStats: string;
  /** Null for user-created listings: new owners have no rating, review count or verified badge yet. */
  ownerRating: number | null;
  ownerRatingCount: number | null;
}

function derive(listing: Listing, lang: 'ar' | 'en' = 'ar'): Derived {
  const h = hashOf(listing.id);
  const isDemo = isDemoListingId(listing.id);
  const rawArea = (listing.area ?? '').trim();
  const hasDistinctArea = Boolean(rawArea && rawArea !== (listing.city ?? '').trim());
  const isShop = listing.type === 'shop';
  const frontage = `${4 + (h % 5)},${h % 10 === 0 ? '5' : '0'}`.replace(',', '.') === '4.0' ? '4' : (4 + (h % 5)).toString();
  const doorWidth = (2.4 + (h % 4) * 0.3).toFixed(1).replace('.', ',');
  const ceiling = (3 + (h % 4) * 0.5).toFixed(1).replace('.', ',');
  const outdoor = listing.features.some((f) => f.includes('أوت') || f.includes('تراس') || f.includes('خارجي'));
  const loading = listing.features.some((f) => f.includes('تحميل'));
  // Values the add-listing form can actually supply via its spec chips.
  // Demo listings keep their seeded/hash-derived specs unchanged; for
  // user-created listings anything not entered here is "غير محدد".
  const readyFinishing = listing.features.some((f) => f.includes('تشطيب جاهز'));
  const fullFinishing = listing.features.some((f) => f.includes('تشطيب كامل'));
  const hasCameras = listing.features.some((f) => f.includes('كاميرات'));
  const has24hAccess = listing.features.some((f) => f.includes('دخول 24 ساعة'));
  const quality = Math.round(listing.score * 10);

  if (lang === 'en') {
    const activityEn =
      listing.activity === 'كافيه ومطعم'
        ? 'a café/restaurant'
        : listing.activity === 'ملابس ومعرض'
          ? 'clothing'
          : listing.activity === 'ورشة ومخزن'
            ? 'a workshop/storage'
            : 'cars';
    const specsEn = isShop
      ? [
          { icon: 'check', label: 'Finishing', value: isDemo ? (readyFinishing ? 'Ready commercial finishing' : 'Ready to operate immediately') : readyFinishing ? 'Ready commercial finishing' : fullFinishing ? 'Full finishing' : 'Not specified' },
          { icon: 'shield', label: 'License', value: isDemo ? (h % 3 === 0 ? 'Valid license' : 'Eligible for a commercial license') : 'Not specified' },
          { icon: 'ruler', label: 'Area', value: `${formatNumber(listing.sizeM2)} m²` },
          { icon: 'door', label: 'Frontage width', value: isDemo ? `${frontage} m` : 'Not specified' },
          { icon: 'up', label: 'Ceiling height', value: isDemo ? `${ceiling} m` : 'Not specified' },
          { icon: 'sun', label: 'Outdoor area', value: outdoor ? 'Available' : isDemo ? 'Not available' : 'Not specified' },
          { icon: 'truck', label: 'Loading door', value: loading ? 'Loading door included' : isDemo ? 'Not available' : 'Not specified' },
        ]
      : [
          { icon: 'door', label: 'Door width', value: isDemo ? `${doorWidth} m` : 'Not specified' },
          { icon: 'up', label: 'Internal height', value: isDemo ? `${ceiling} m` : 'Not specified' },
          { icon: 'camera', label: 'CCTV cameras', value: isDemo ? (h % 2 === 0 ? 'Cameras installed' : 'Not available') : hasCameras ? 'Cameras installed' : 'Not specified' },
          { icon: 'shield', label: 'Security', value: isDemo ? (h % 2 === 0 ? 'Card access + cameras' : 'Card access') : 'Not specified' },
          { icon: 'clock', label: 'Access', value: isDemo ? 'Available around the clock' : has24hAccess ? 'Available around the clock' : 'Not specified' },
          { icon: 'bolt', label: 'Water & electricity', value: isDemo ? 'Both available inside' : 'Not specified' },
        ];
    const highlightsEn = isShop
      ? [
          { icon: 'pin', title: `Prime location in ${placeName(listing.city)}`, sub: `High street traffic, suitable for ${activityEn}` },
          { icon: 'key', title: 'Ready for immediate handover', sub: `${listing.features[0] ? translateFeature(listing.features[0], 'en') : isDemo ? '' : 'Not specified'} · ${listing.features[1] ? translateFeature(listing.features[1], 'en') : isDemo ? 'Finishing ready to operate' : 'Not specified'}` },
          {
            icon: 'shield',
            title: listing.verifiedAt ? 'Verified by a site visit' : 'Full details shown',
            sub: listing.verifiedAt ? 'Visited on site — see the specs and feasibility calculator before booking' : 'Review the specs and feasibility calculator before booking',
          },
        ]
      : [
          { icon: 'pin', title: `Easy access in ${placeName(listing.city)}`, sub: hasDistinctArea ? `${placeName(rawArea)} · ${listing.features[1] ? translateFeature(listing.features[1], 'en') : isDemo ? 'Near the main road' : 'Not specified'}` : (listing.features[1] ? translateFeature(listing.features[1], 'en') : isDemo ? 'Near the main road' : 'Not specified') },
          { icon: 'door', title: 'Secure protected door', sub: `${listing.features[0] ? translateFeature(listing.features[0], 'en') : isDemo ? '' : 'Not specified'} · Suitable for a car or storage` },
          {
            icon: 'shield',
            title: listing.verifiedAt ? 'Verified by a site visit' : 'Full details shown',
            sub: listing.verifiedAt ? 'Visited on site — see the specs and feasibility calculator before booking' : 'Review the specs and feasibility calculator before booking',
          },
        ];
    return {
      frontageOrDoor: isDemo ? (isShop ? `Frontage ${frontage} m` : `Door ${doorWidth} m wide`) : 'Not specified',
      finishing: isShop
        ? isDemo
          ? readyFinishing
            ? 'Ready finishing'
            : 'Commercial finishing'
          : readyFinishing
            ? 'Ready finishing'
            : fullFinishing
              ? 'Full finishing'
              : 'Not specified'
        : (listing.features[1] ? translateFeature(listing.features[1], 'en') : isDemo ? 'Concrete floor' : 'Not specified'),
      ceilingHeight: isDemo ? ceiling : 'Not specified',
      specs: specsEn,
      highlights: highlightsEn,
      locationScores: [
        { label: 'Street traffic', value: clampPercent(listing.score * 9 + (listing.sizeM2 > 100 ? 6 : 2)) },
        { label: 'Nearby competitors', value: clampPercent(100 - listing.score * 7 + (h % 9)) },
        { label: 'Accessibility', value: clampPercent(quality - (h % 8)) },
      ],
      ownerName: listing.ownerName ?? (isDemo ? OWNER_NAMES_EN[h % OWNER_NAMES_EN.length] : 'Owner'),
      ownerStats: isDemo ? `Usually replies within ${h % 2 === 0 ? 'an hour' : 'two hours'} · ${2 + (h % 5)} other places` : '',
      ownerRating: isDemo ? Math.round((4.2 + (h % 8) / 10) * 10) / 10 : null,
      ownerRatingCount: isDemo ? 12 + (h % 60) : null,
    };
  }

  const specs = isShop
    ? [
        { icon: 'check', label: 'التشطيب', value: isDemo ? (readyFinishing ? 'تشطيب تجاري جاهز' : 'جاهز للتشغيل فوراً') : readyFinishing ? 'تشطيب تجاري جاهز' : fullFinishing ? 'تشطيب كامل' : 'غير محدد' },
        { icon: 'shield', label: 'الترخيص', value: isDemo ? (h % 3 === 0 ? 'رخصة سارية' : 'قابل للترخيص التجاري') : 'غير محدد' },
        { icon: 'ruler', label: 'المساحة', value: `${formatNumber(listing.sizeM2)} م²` },
        { icon: 'door', label: 'عرض الواجهة', value: isDemo ? `${frontage} م` : 'غير محدد' },
        { icon: 'up', label: 'ارتفاع السقف', value: isDemo ? `${ceiling} م` : 'غير محدد' },
        { icon: 'sun', label: 'أوت دور', value: outdoor ? 'متاح' : isDemo ? 'غير متاح' : 'غير محدد' },
        { icon: 'truck', label: 'باب التحميل', value: loading ? 'يوجد باب تحميل' : isDemo ? 'غير متوفر' : 'غير محدد' },
      ]
    : [
        { icon: 'door', label: 'عرض الباب', value: isDemo ? `${doorWidth} م` : 'غير محدد' },
        { icon: 'up', label: 'الارتفاع الداخلي', value: isDemo ? `${ceiling} م` : 'غير محدد' },
        { icon: 'camera', label: 'كاميرات مراقبة', value: isDemo ? (h % 2 === 0 ? 'يوجد كاميرات' : 'غير متوفر') : hasCameras ? 'يوجد كاميرات' : 'غير محدد' },
        { icon: 'shield', label: 'الأمن', value: isDemo ? (h % 2 === 0 ? 'دخول ذاتي بالبطاقة + كاميرات' : 'دخول ذاتي بالبطاقة') : 'غير محدد' },
        { icon: 'clock', label: 'الدخول', value: isDemo ? 'متاح على مدار الساعة' : has24hAccess ? 'متاح على مدار الساعة' : 'غير محدد' },
        { icon: 'bolt', label: 'مياه وكهرباء', value: isDemo ? 'متوفران داخل المكان' : 'غير محدد' },
      ];

  const highlights = isShop
    ? [
        { icon: 'pin', title: `موقع حيوي في ${listing.city}`, sub: `حركة الشارع عالية ومناسب لنشاط «${listing.activity}»` },
        { icon: 'key', title: 'جاهز للاستلام الفوري', sub: `${listing.features[0] ?? (isDemo ? '' : 'غير محدد')} · ${listing.features[1] ?? (isDemo ? 'تشطيب مناسب للتشغيل' : 'غير محدد')}` },
        {
          icon: 'shield',
          title: listing.verifiedAt ? 'موثّق بزيارة ميدانية' : 'بيانات موضحة بالكامل',
          sub: listing.verifiedAt ? `تمت زيارة المكان في ${listing.verifiedAt}` : 'راجع المواصفات وحاسبة الجدوى قبل الحجز',
        },
      ]
    : [
        { icon: 'pin', title: `دخول سهل في ${listing.city}`, sub: hasDistinctArea ? `${rawArea} · ${listing.features[1] ?? (isDemo ? 'قريب من الطريق الرئيسي' : 'غير محدد')}` : (listing.features[1] ?? (isDemo ? 'قريب من الطريق الرئيسي' : 'غير محدد')) },
        { icon: 'door', title: 'باب آمن ومحمي', sub: `${listing.features[0] ?? (isDemo ? '' : 'غير محدد')} · مناسب لعربية أو تخزين` },
        {
          icon: 'shield',
          title: listing.verifiedAt ? 'موثّق بزيارة ميدانية' : 'بيانات موضحة بالكامل',
          sub: listing.verifiedAt ? `تمت زيارة المكان في ${listing.verifiedAt}` : 'راجع المواصفات وحاسبة الجدوى قبل الحجز',
        },
      ];

  const locationScores = [
    { label: 'حركة الشارع', value: clampPercent(listing.score * 9 + (listing.sizeM2 > 100 ? 6 : 2)) },
    { label: 'المنافسين القريبين', value: clampPercent(100 - listing.score * 7 + (h % 9)) },
    { label: 'سهولة الوصول', value: clampPercent(quality - (h % 8)) },
  ];

  return {
    frontageOrDoor: isDemo ? (isShop ? `واجهة ${frontage} م` : `باب بعرض ${doorWidth} م`) : 'غير محدد',
    finishing: isShop
      ? isDemo
        ? readyFinishing
          ? 'تشطيب جاهز'
          : 'تشطيب تجاري'
        : readyFinishing
          ? 'تشطيب جاهز'
          : fullFinishing
            ? 'تشطيب كامل'
            : 'غير محدد'
      : listing.features[1] ?? (isDemo ? 'أرضية خرسانية' : 'غير محدد'),
    ceilingHeight: isDemo ? ceiling : 'غير محدد',
    specs,
    highlights,
    locationScores,
    ownerName: listing.ownerName ?? (isDemo ? OWNER_NAMES[h % OWNER_NAMES.length] : 'المالك'),
    ownerStats: isDemo ? `يرد عادة خلال ${h % 2 === 0 ? 'ساعة' : 'ساعتين'} · ${2 + (h % 5)} أماكن أخرى` : '',
    ownerRating: isDemo ? Math.round((4.2 + (h % 8) / 10) * 10) / 10 : null,
    ownerRatingCount: isDemo ? 12 + (h % 60) : null,
  };
}

export default function DetailPage({
  listing,
  favourite,
  favourites,
  onToggleFavourite,
  onBack,
  onOpen,
  user,
  onRequireLogin,
  onSendOffer,
  onOpenContract,
  allListings,
  onOpenChat,
  canReview,
  onViewingBooked,
  onReportReceived,
}: Props) {
  const [offerOpen, setOfferOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const { t, lang } = useLang();
  const en = lang === 'en';
  const [expanded, setExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [toast, setToast] = useState('');
  const bookingRef = useRef<HTMLDivElement>(null);

  const d = derive(listing, lang);
  const quality = Math.round(listing.score * 10);
  const kind = listing.type === 'shop' ? 'shop' : 'garage';
  const typeLabel = listing.type === 'shop' ? 'محل' : 'جراج';
  const rawArea = (listing.area ?? '').trim();
  const hasDistinctArea = Boolean(rawArea && rawArea !== (listing.city ?? '').trim());
  const placeLabel = placeLabelFor(listing, lang);
  const similar = (allListings ?? LISTINGS).filter((l) => l.type === listing.type && l.id !== listing.id);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setExpanded(false);
    setShowAll(false);
  }, [listing.id]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const [inCompare, setInCompare] = useState(() => loadCompareIds().includes(listing.id));

  useEffect(() => {
    const sync = () => setInCompare(loadCompareIds().includes(listing.id));
    window.addEventListener(COMPARE_EVENT, sync);
    sync();
    return () => window.removeEventListener(COMPARE_EVENT, sync);
  }, [listing.id]);

  const share = async () => {
    const result = await shareOrCopy(listing.title, en ? `Check this place on Rentiva: ${listing.title} — EGP ${formatNumber(listing.monthlyRent)}/month` : `شوف المكان ده على رينتيفا: ${listing.title} — ${formatNumber(listing.monthlyRent)} ج/شهر`);
    setToast(result === 'shared' ? (en ? 'Place shared' : 'اتشارك المكان') : result === 'copied' ? (en ? 'Place link copied' : 'اتنسخ رابط المكان') : en ? 'Could not share' : 'تعذرت المشاركة');
  };

  const toggleCompare = () => {
    const result = toggleCompareId(listing.id);
    if (result.result === 'full') setToast(en ? 'You can compare up to 3 places' : 'تقدر تقارن 3 أماكن بس');
    else if (result.result === 'added') setToast(en ? 'Added to comparison' : 'اتضاف للمقارنة');
    else setToast(en ? 'Removed from comparison' : 'اتشال من المقارنة');
  };

  const scrollToBooking = () => {
    bookingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isDemo = isDemoListingId(listing.id);
  const featuresTextEn = listing.features.map((f) => translateFeature(f, 'en')).join(', ');
  const featuresTextAr = listing.features.join(' و');
  const descriptionShort = en
    ? `A ${listing.activity === 'جراج عربية' ? 'garage' : 'shop'} space of ${formatNumber(listing.sizeM2)} m² in ${placeLabel} — ${listing.features.map((f) => translateFeature(f, 'en')).join(', ')}. Monthly rent EGP ${formatNumber(listing.monthlyRent)}, ready to operate depending on your activity and licenses.`
    : hasDistinctArea
      ? `مكان ${listing.activity} بمساحة ${formatNumber(listing.sizeM2)} م² في ${rawArea} بـ${listing.city}، بـ${listing.features.join(' و')}. إيجار شهري ${formatNumber(listing.monthlyRent)} ج، مناسب للتشغيل الفوري حسب طبيعة النشاط والتراخيص المطلوبة.`
      : `مكان ${listing.activity} بمساحة ${formatNumber(listing.sizeM2)} م² في ${listing.city}، بـ${listing.features.join(' و')}. إيجار شهري ${formatNumber(listing.monthlyRent)} ج، مناسب للتشغيل الفوري حسب طبيعة النشاط والتراخيص المطلوبة.`;
  const descriptionShortUser = en
    ? `A ${listing.activity === 'جراج عربية' ? 'garage' : 'shop'} space of ${formatNumber(listing.sizeM2)} m² in ${placeLabel}${featuresTextEn ? ` — ${featuresTextEn}` : ''}. Monthly rent EGP ${formatNumber(listing.monthlyRent)}.`
    : hasDistinctArea
      ? `مكان ${listing.activity} بمساحة ${formatNumber(listing.sizeM2)} م² في ${rawArea} بـ${listing.city}${featuresTextAr ? `، بـ${featuresTextAr}` : ''}. إيجار شهري ${formatNumber(listing.monthlyRent)} ج.`
      : `مكان ${listing.activity} بمساحة ${formatNumber(listing.sizeM2)} م² في ${listing.city}${featuresTextAr ? `، بـ${featuresTextAr}` : ''}. إيجار شهري ${formatNumber(listing.monthlyRent)} ج.`;
  const descriptionLong = en
    ? `Located in ${placeLabel}, close to main roads and daily services. Interior area ${formatNumber(listing.sizeM2)} m² with a ${d.ceilingHeight} m ceiling, featuring ${listing.features.map((f) => translateFeature(f, 'en')).join(', ')}. A site viewing is the surest way to confirm the place fits your activity — check the payment plan before booking: first payment EGP ${formatNumber(firstPayment(listing))} covers rent, deposit and commission.`
    : hasDistinctArea
      ? `يقع المكان في قلب ${listing.city} بمنطقة ${rawArea}، على مسافة قريبة من الطرق والخدمات اليومية. المساحة الداخلية ${formatNumber(listing.sizeM2)} م² بارتفاع سقف ${d.ceilingHeight} م، مع ${listing.features.join(' و')}. المعاينة على الطبيعة هي الطريقة الأضمن للتأكد من مطابقة المكان لنشاطك، ويمكنك التأكد قبل الحجز من خطة الدفع: أول دفعة ${formatNumber(firstPayment(listing))} ج تشمل الإيجار والتأمين والعمولة.`
      : `يقع المكان في قلب ${listing.city}، على مسافة قريبة من الطرق والخدمات اليومية. المساحة الداخلية ${formatNumber(listing.sizeM2)} م² بارتفاع سقف ${d.ceilingHeight} م، مع ${listing.features.join(' و')}. المعاينة على الطبيعة هي الطريقة الأضمن للتأكد من مطابقة المكان لنشاطك، ويمكنك التأكد قبل الحجز من خطة الدفع: أول دفعة ${formatNumber(firstPayment(listing))} ج تشمل الإيجار والتأمين والعمولة.`;
  const descriptionLongUser = en
    ? `Located in ${placeLabel}, close to main roads and daily services. Interior area ${formatNumber(listing.sizeM2)} m²${featuresTextEn ? `, featuring ${featuresTextEn}` : ''}. A site viewing is the surest way to confirm the place fits your activity — check the payment plan before booking: first payment EGP ${formatNumber(firstPayment(listing))} covers rent, deposit and commission.`
    : hasDistinctArea
      ? `يقع المكان في قلب ${listing.city} بمنطقة ${rawArea}، على مسافة قريبة من الطرق والخدمات اليومية. المساحة الداخلية ${formatNumber(listing.sizeM2)} م²${featuresTextAr ? `، مع ${featuresTextAr}` : ''}. المعاينة على الطبيعة هي الطريقة الأضمن للتأكد من مطابقة المكان لنشاطك، ويمكنك التأكد قبل الحجز من خطة الدفع: أول دفعة ${formatNumber(firstPayment(listing))} ج تشمل الإيجار والتأمين والعمولة.`
      : `يقع المكان في قلب ${listing.city}، على مسافة قريبة من الطرق والخدمات اليومية. المساحة الداخلية ${formatNumber(listing.sizeM2)} م²${featuresTextAr ? `، مع ${featuresTextAr}` : ''}. المعاينة على الطبيعة هي الطريقة الأضمن للتأكد من مطابقة المكان لنشاطك، ويمكنك التأكد قبل الحجز من خطة الدفع: أول دفعة ${formatNumber(firstPayment(listing))} ج تشمل الإيجار والتأمين والعمولة.`;

  const shareIcon = (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M12 3v12M7.5 7L12 2.5 16.5 7M5 12v8h14v-8" />
    </svg>
  );
  const heartIcon = (filled: boolean) => (
    <span className="heart-glyph" style={{ fontSize: 20, color: filled ? '#E31C5F' : 'currentColor' }} aria-hidden="true">♥</span>
  );
  const backIcon = (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={en ? 'M14 5l-7 7 7 7' : 'M14 5l7 7-7 7'} />
    </svg>
  );

  return (
    <div className="detail-page">
      <div className="detail-container">
        <button type="button" className="detail-back" onClick={onBack}>
          {backIcon}
          <span>{t('back')}</span>
        </button>

        <div className="detail-title-row">
          <h1 className="detail-title">{en && listing.titleEn ? listing.titleEn : listing.title}</h1>
          <div className="detail-title-actions">
            <button type="button" className="detail-text-action" onClick={share}>
              {shareIcon}
              <span>{t('share')}</span>
            </button>
            <button
              type="button"
              className="detail-text-action"
              onClick={() => onToggleFavourite(listing.id)}
              aria-pressed={favourite}
            >
              {heartIcon(favourite)}
              <span>{t('save')}</span>
            </button>
            <button
              type="button"
              className="detail-text-action"
              onClick={toggleCompare}
              aria-pressed={inCompare}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M8 3v18M16 3v18M3 8h5M16 8h5M3 16h5M16 16h5" />
              </svg>
              <span>{inCompare ? (en ? 'In compare' : 'في المقارنة') : t('compare')}</span>
            </button>
            <button type="button" className="detail-text-action" onClick={() => setReportOpen(true)}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M5 21V4m0 1h12l-2.5 3.5L17 12H5" />
              </svg>
              <span>{t('report')}</span>
            </button>
          </div>
        </div>

        {/* Desktop gallery mosaic */}
        <div className="gallery-mosaic">
          <div className="gallery-tile gallery-tile-main">
            <ListingArt listing={listing} index={0} seed={`${listing.id}-1`} />
          </div>
          {[2, 3, 4, 5].map((n) => (
            <div key={n} className={`gallery-tile gallery-tile-${n}`}>
              <ListingArt listing={listing} index={n - 1} seed={`${listing.id}-${n}`} />
              {n === 5 && (
                <button type="button" className="gallery-show-all" onClick={() => setShowAll((s) => !s)}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                    <rect x="3" y="3" width="8" height="8" rx="1.5" />
                    <rect x="13" y="3" width="8" height="8" rx="1.5" />
                    <rect x="3" y="13" width="8" height="8" rx="1.5" />
                    <rect x="13" y="13" width="8" height="8" rx="1.5" />
                  </svg>
                  {en ? 'Show all photos' : 'عرض كل الصور'}
                </button>
              )}
            </div>
          ))}
        </div>

        {showAll && (
          <div className="gallery-all-strip">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="gallery-all-tile">
                <ListingArt listing={listing} index={n - 1} seed={`${listing.id}-${n}`} />
              </div>
            ))}
          </div>
        )}

        {/* Mobile gallery */}
        <div className="gallery-mobile">
          <div className="gallery-mobile-track">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="gallery-mobile-slide">
                <ListingArt listing={listing} index={n - 1} seed={`${listing.id}-${n}`} />
              </div>
            ))}
          </div>
          <div className="gallery-mobile-actions">
            <button type="button" className="gallery-circle-btn" onClick={onBack} aria-label={en ? 'Back' : 'رجوع'}>
              {backIcon}
            </button>
            <span className="gallery-mobile-spacer" />
            <button type="button" className="gallery-circle-btn" onClick={share} aria-label={en ? 'Share' : 'مشاركة'}>
              {shareIcon}
            </button>
            <button
              type="button"
              className="gallery-circle-btn"
              onClick={() => onToggleFavourite(listing.id)}
              aria-label={en ? 'Save' : 'حفظ'}
              aria-pressed={favourite}
            >
              {heartIcon(favourite)}
            </button>
          </div>
        </div>

        <div className="detail-grid">
          <div className="detail-content">
            <section className="detail-section detail-first-section">
              <h2 className="detail-h2">
                {en ? `${kind === 'shop' ? 'Shop' : 'Garage'} in ${placeLabel}` : `${typeLabel} في ${placeLabel}`}
              </h2>
              <p className="detail-meta">
                {formatNumber(listing.sizeM2)} {en ? 'm²' : 'م²'} · {d.frontageOrDoor} · {d.finishing}
              </p>
              <p className="detail-rating">
                <span className="rating-star">★ {listing.score.toFixed(1)}/10</span>
                <span aria-hidden="true">·</span>
                <span>{t('qualityScore')} {quality}</span>
                {listing.verifiedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{t('verifiedVisit')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{en ? 'Last visit' : 'آخر زيارة'}: {en ? listing.verifiedAt.replace('يناير', 'January').replace('فبراير', 'February').replace('مارس', 'March').replace('أبريل', 'April') : listing.verifiedAt}</span>
                  </>
                )}
              </p>
            </section>

            <section className="detail-section highlights">
              {d.highlights.map((row) => (
                <div key={row.title} className="highlight-row">
                  <span className="highlight-icon">
                    <SpecIcon name={row.icon} />
                  </span>
                  <span className="highlight-text">
                    <strong>{row.title}</strong>
                    <small>{row.sub}</small>
                  </span>
                </div>
              ))}
            </section>

            <section className="detail-section">
              <p className="detail-description">{listing.description || (isDemo ? descriptionShort : descriptionShortUser)}</p>
              {expanded && !listing.description && <p className="detail-description">{isDemo ? descriptionLong : descriptionLongUser}</p>}
              <button type="button" className="detail-more-btn" onClick={() => setExpanded((e) => !e)}>
                {expanded ? t('showLess') : t('showMore')}
              </button>
            </section>

            <section className="detail-section">
              <h2 className="detail-h2">{t('specs')}</h2>
              <div className="specs-grid">
                {d.specs.map((s) => (
                  <div key={s.label} className="spec-row">
                    <span className="spec-icon">
                      <SpecIcon name={s.icon} />
                    </span>
                    <span className="spec-text">
                      <span className="spec-label">{s.label}</span>
                      <span className="spec-value">{s.value}</span>
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="detail-section">
              <h2 className="detail-h2">{t('locationScore')}</h2>
              <div className="location-bars">
                {d.locationScores.map((bar, i) => (
                  <div key={bar.label} className="location-bar-row">
                    <div className="location-bar-head">
                      <span>{bar.label}</span>
                      <span>{bar.value}%</span>
                    </div>
                    <div className="location-bar-track">
                      <div
                        className={`location-bar-fill ${i === 1 ? 'is-amber' : ''}`}
                        style={{ width: `${bar.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="location-note">{en ? 'Indicative demo scores computed from the place rating and specs.' : 'درجات تقديرية تجريبية محسوبة من تقييم المكان ومواصفاته.'}</p>
            </section>

            <PriceHistory listing={listing} />

            <FeasibilityCalculator listing={listing} />

            <section className="detail-section owner-section">
              <div className="owner-card">
                <span className="owner-avatar" aria-hidden="true">
                  {d.ownerName.charAt(0)}
                </span>
                <div className="owner-info">
                  <p className="owner-name">{d.ownerName}</p>
                  {d.ownerRating !== null && d.ownerRatingCount !== null && (
                    <>
                      <p className="owner-verified">{t('verifiedHost')}</p>
                      <p className="owner-stats">
                        ★ {d.ownerRating.toFixed(1)} ({d.ownerRatingCount} {en ? 'reviews' : 'تقييم'}) · {d.ownerStats}
                      </p>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  className="owner-message-btn"
                  onClick={() => {
                    if (user) {
                      onOpenChat(listing, d.ownerName);
                    } else {
                      onRequireLogin(() => onOpenChat(listing, d.ownerName));
                    }
                  }}
                >
                  {t('contactOwner')}
                </button>
              </div>
              <button type="button" className="report-link-btn" onClick={() => setReportOpen(true)}>
                {t('reportListing')}
              </button>
            </section>

            <section className="detail-section">
              <h2 className="detail-h2">{t('sampleContract')}</h2>
              <p className="detail-description">
                {en ? 'See the contract layout and key clauses before committing — this is a demo guidance sample, not a legal contract.' : 'شوف شكل العقد وبنوده الأساسية قبل أي التزام — ده نموذج استرشادي تجريبي، مش عقد قانوني.'}
              </p>
              <button type="button" className="contract-open-btn" onClick={() => onOpenContract(listing)}>
                {en ? 'View the sample contract' : 'شوف العقد النموذجي'}
              </button>
            </section>

            <HandoverChecklist listingId={listing.id} />

            <ReviewsSection key={listing.id} listingId={listing.id} canReview={canReview} />
          </div>

          <div className="detail-side" ref={bookingRef}>
            <BookingCard
              listing={listing}
              onBooked={(message) => {
                setToast(message);
                onViewingBooked(listing);
              }}
              onMakeOffer={() => {
                if (user) {
                  setOfferOpen(true);
                } else {
                  onRequireLogin(() => setOfferOpen(true));
                }
              }}
            />
          </div>
        </div>

        <div className="similar-wrap">
          <Rail title={en ? 'Similar places' : 'أماكن مشابهة'}>
            {similar.map((l) => (
              <ListingCard
                key={l.id}
                listing={l}
                favourite={favourites.includes(l.id)}
                onToggleFavourite={onToggleFavourite}
                onOpen={onOpen}
              />
            ))}
          </Rail>
        </div>
      </div>

      <div className="mobile-booking-bar">
        <div className="mobile-booking-prices">
          <strong>
            {en
              ? `EGP ${formatNumber(listing.monthlyRent)} / month`
              : `${formatNumber(listing.monthlyRent)} ج / شهر`}
          </strong>
          <small>
            {en
              ? `First payment EGP ${formatNumber(firstPayment(listing))}`
              : `أول دفعة ${formatNumber(firstPayment(listing))} ج`}
          </small>
        </div>
        <button type="button" className="mobile-booking-btn" onClick={scrollToBooking}>
          {t('bookViewing')}
        </button>
      </div>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        onSubmit={(reason, note) => {
          try {
            const raw = localStorage.getItem('rentiva-reports');
            const existing = raw ? (JSON.parse(raw) as unknown[]) : [];
            localStorage.setItem(
              'rentiva-reports',
              JSON.stringify([
                ...existing,
                { id: `report-${Date.now()}`, listingId: listing.id, reason, note, ts: Date.now() },
              ]),
            );
          } catch {
            /* التخزين المحلي غير متاح */
          }
          setToast(en ? 'Thanks, we received your report and will review it' : 'شكراً، وصلنا بلاغك وهنراجعه');
          onReportReceived(listing);
        }}
      />

      <OfferModal
        open={offerOpen}
        listing={listing}
        onClose={() => setOfferOpen(false)}
        onSend={(amount, message) => {
          onSendOffer(listing, amount, message);
          setOfferOpen(false);
        }}
      />

      {toast && (
        <div className="detail-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
