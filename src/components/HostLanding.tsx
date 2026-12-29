import { useState } from 'react';
import { formatNumber, type ListingType } from '../data/listings';
import { HOST_ZONE_NAMES, estimateMonthly } from '../data/hosting';
import { HOST_GARAGE_PHOTO, HOST_SHOP_PHOTO } from '../data/defaultPhotos';
import { useLang } from '../data/i18n';

interface Props {
  onStart: () => void;
}

const ZONE_EN: Record<string, string> = {
  '6 أكتوبر': '6th of October',
  'الشيخ زايد': 'Sheikh Zayed',
  'التجمع الخامس': 'Fifth Settlement',
  'مدينة نصر': 'Nasr City',
};

const STEPS = [
  {
    title: { ar: 'انشر إعلانك', en: 'List your place' },
    text: {
      ar: 'اكتب بيانات مكانك ومواصفاته في دقائق، وصور الواجهة والمساحة من الداخل.',
      en: 'Write your place details and specs in minutes, with photos of the frontage and interior.',
    },
  },
  {
    title: { ar: 'استقبل المعاينات والعروض', en: 'Receive viewings and offers' },
    text: {
      ar: 'المستأجرون يطلبون المعاينة ويقدمون عروض أسعار، وكل التفاوض بيتم جوه رينتيفا.',
      en: 'Tenants request viewings and make offers, and all negotiation happens inside Rentiva.',
    },
  },
  {
    title: { ar: 'استلم دخلك بأمان', en: 'Get paid safely' },
    text: {
      ar: 'اتفق على العقد النموذجي وجدول الدفع، وتابع المدفوعات والصيانة من لوحة المالك.',
      en: 'Agree the sample contract and payment schedule, then track payments and maintenance from your dashboard.',
    },
  },
];

const FAQS = [
  {
    q: { ar: 'كم تكلفة نشر الإعلان؟', en: 'How much does listing cost?' },
    a: {
      ar: 'نشر الإعلان نفسه مجاني في النسخة التجريبية. العمولة الموضحة في الإعلان تُحسب عند التعاقد فقط، وكل الأرقام هنا تقديرية للتوضيح.',
      en: 'Listing itself is free in this demo version. The commission shown is calculated only at contract signing, and all figures here are illustrative estimates.',
    },
  },
  {
    q: { ar: 'هل بياناتي ومكانى آمنين؟', en: 'Are my data and place safe?' },
    a: {
      ar: 'رقم موبايلك لا يظهر للمستأجر أبداً. التواصل كله داخل رينتيفا، وتقدر إيقاف الإعلان أو تعديله في أي وقت من لوحة المالك.',
      en: 'Your phone number is never shown to tenants. All communication stays inside Rentiva, and you can pause or edit your listing anytime from the owner dashboard.',
    },
  },
  {
    q: { ar: 'إزاي بيتحدد سعر الإيجار؟', en: 'How is the rent priced?' },
    a: {
      ar: 'السعر بيحدده المالك حسب المنطقة والمساحة والنشاط وحالة التشطيب. الحاسبة فوق بتديك تقدير تجريبي للمقارنة بس، والسعر النهائي قرارك.',
      en: 'The owner sets the price by zone, area, activity and finishing. The calculator above is only a demo estimate for comparison — the final price is your call.',
    },
  },
  {
    q: { ar: 'إمتى أقدر أوقف أو أعدل الإعلان؟', en: 'When can I pause or edit my listing?' },
    a: {
      ar: 'في أي وقت من لوحة المالك تقدر توقف النشر مؤقتاً أو تنشره من جديد، والتعديلات بتظهر للمستأجرين بعد الحفظ مباشرة.',
      en: 'Anytime from the owner dashboard you can pause publishing or republish, and changes appear to tenants right after saving.',
    },
  },
];

export default function HostLanding({ onStart }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const L = (pair: { ar: string; en: string }) => (en ? pair.en : pair.ar);

  const [type, setType] = useState<ListingType>('shop');
  const [size, setSize] = useState(100);
  const [zone, setZone] = useState(HOST_ZONE_NAMES[0]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const estimate = estimateMonthly(type, zone, size);

  return (
    <div className="host-page">
      <div className="host-container">
        <h1 className="host-hero-title">{en ? 'Your place could earn for you' : 'مكانك ممكن يكسبك'}</h1>
        <p className="host-hero-sub">
          {en
            ? 'Turn an empty shop or garage into steady monthly income. List it in minutes and receive offers from serious tenants.'
            : 'حوّل المحل أو الجراج الفاضي لدخل شهري ثابت. انشر إعلانك في دقائق واستقبل العروض من مستأجرين جادين.'}
        </p>

        <div className="host-hero-art">
          <div className="host-hero-tile">
            <img src={HOST_SHOP_PHOTO} alt="" loading="lazy" />
          </div>
          <div className="host-hero-tile">
            <img src={HOST_GARAGE_PHOTO} alt="" loading="lazy" />
          </div>
        </div>

        <section className="host-estimator" aria-label={en ? 'Demo earnings estimator' : 'حاسبة الأرباح التقديرية'}>
          <h2 className="host-estimator-title">{en ? 'Estimate your earnings' : 'احسب أرباحك التقريبية'}</h2>

          <div className="host-type-toggle" role="group" aria-label={en ? 'Place type' : 'نوع المكان'}>
            <button
              type="button"
              className={`host-type-btn ${type === 'shop' ? 'is-active' : ''}`}
              onClick={() => setType('shop')}
              aria-pressed={type === 'shop'}
            >
              {en ? 'Shop' : 'محل'}
            </button>
            <button
              type="button"
              className={`host-type-btn ${type === 'garage' ? 'is-active' : ''}`}
              onClick={() => setType('garage')}
              aria-pressed={type === 'garage'}
            >
              {en ? 'Garage' : 'جراج'}
            </button>
          </div>

          <label className="filters-field host-field">
            <span className="filters-field-label">
              {en ? 'Zone' : 'المنطقة'}: <strong className="host-zone-name">{en ? ZONE_EN[zone] ?? zone : zone}</strong>
            </span>
            <select
              className="filters-input"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              aria-label={en ? 'Place zone' : 'منطقة المكان'}
            >
              {HOST_ZONE_NAMES.map((name) => (
                <option key={name} value={name}>
                  {en ? ZONE_EN[name] ?? name : name}
                </option>
              ))}
            </select>
          </label>

          <div className="host-slider-block">
            <div className="host-slider-head">
              <span>{en ? 'Place area' : 'مساحة المكان'}</span>
              <strong>{formatNumber(size)} {en ? 'm²' : 'م²'}</strong>
            </div>
            <input
              type="range"
              className="filters-slider"
              min={20}
              max={500}
              step={10}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              aria-label={en ? 'Place area in square metres' : 'مساحة المكان بالمتر المربع'}
            />
            <div className="filters-slider-scale" aria-hidden="true">
              <span>{en ? '20 m²' : '20 م²'}</span>
              <span>{en ? '500 m²' : '500 م²'}</span>
            </div>
          </div>

          <div className="host-estimate-result">
            <span className="host-estimate-label">{en ? 'You could earn about' : 'تقدر تكسب تقريباً'}</span>
            <span className="host-estimate-value">
              {en ? `Around EGP ${formatNumber(estimate)} / month` : `حوالي ${formatNumber(estimate)} ج/شهر`}
            </span>
            <span className="host-estimate-note">
              {en
                ? 'Demo estimate based on average zone prices — not a guaranteed income promise'
                : 'تقدير تجريبي بناءً على متوسط أسعار المنطقة — مش وعد بدخل مؤكد'}
            </span>
          </div>
        </section>

        <section className="host-steps" aria-label={en ? 'Listing steps' : 'خطوات نشر الإعلان'}>
          {STEPS.map((step, i) => (
            <div key={step.title.en} className="host-step-card">
              <span className="host-step-number">{i + 1}</span>
              <h3 className="host-step-title">{L(step.title)}</h3>
              <p className="host-step-text">{L(step.text)}</p>
            </div>
          ))}
        </section>

        <section className="host-faq" aria-label={en ? 'Frequently asked questions' : 'الأسئلة الشائعة'}>
          <h2 className="host-faq-title">{en ? 'Frequently asked questions' : 'أسئلة شائعة'}</h2>
          {FAQS.map((faq, i) => {
            const open = openFaq === i;
            return (
              <div key={faq.q.en} className="host-faq-item">
                <button
                  type="button"
                  className="host-faq-q"
                  onClick={() => setOpenFaq(open ? null : i)}
                  aria-expanded={open}
                >
                  <span>{L(faq.q)}</span>
                  <span className={`host-faq-chevron ${open ? 'is-open' : ''}`} aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </span>
                </button>
                {open && <p className="host-faq-a">{L(faq.a)}</p>}
              </div>
            );
          })}
        </section>

        <div className="host-cta-wrap">
          <button type="button" className="host-cta-btn" onClick={onStart}>
            {en ? 'Start advertising' : 'ابدأ الإعلان'}
          </button>
          <p className="host-cta-note">
            {en ? 'Demo publishing in this version — listing data is for display only' : 'النشر تجريبي في هذه النسخة — بيانات الإعلانات للعرض فقط'}
          </p>
        </div>
      </div>
    </div>
  );
}
