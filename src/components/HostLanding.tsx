import { useState } from 'react';
import { formatNumber, type ListingType } from '../data/listings';
import { HOST_ZONE_NAMES, estimateMonthly } from '../data/hosting';
import SceneArt from './SceneArt';

interface Props {
  onStart: () => void;
}

const STEPS = [
  {
    title: 'انشر إعلانك',
    text: 'اكتب بيانات مكانك ومواصفاته في دقائق، وصور الواجهة والمساحة من الداخل.',
  },
  {
    title: 'استقبل المعاينات والعروض',
    text: 'المستأجرون يطلبون المعاينة ويقدمون عروض أسعار، وكل التفاوض بيتم جوه رينتيفا.',
  },
  {
    title: 'استلم دخلك بأمان',
    text: 'اتفق على العقد النموذجي وجدول الدفع، وتابع المدفوعات والصيانة من لوحة المالك.',
  },
];

const FAQS = [
  {
    q: 'كم تكلفة نشر الإعلان؟',
    a: 'نشر الإعلان نفسه مجاني في النسخة التجريبية. العمولة الموضحة في الإعلان تُحسب عند التعاقد فقط، وكل الأرقام هنا تقديرية للتوضيح.',
  },
  {
    q: 'هل بياناتي ومكانى آمنين؟',
    a: 'رقم موبايلك لا يظهر للمستأجر أبداً. التواصل كله داخل رينتيفا، وتقدر إيقاف الإعلان أو تعديله في أي وقت من لوحة المالك.',
  },
  {
    q: 'إزاي بيتحدد سعر الإيجار؟',
    a: 'السعر بيحدده المالك حسب المنطقة والمساحة والنشاط وحالة التشطيب. الحاسبة فوق بتديك تقدير تجريبي للمقارنة بس، والسعر النهائي قرارك.',
  },
  {
    q: 'إمتى أقدر أوقف أو أعدّل الإعلان؟',
    a: 'في أي وقت من لوحة المالك تقدر توقف النشر مؤقتاً أو تنشره من جديد، والتعديلات بتظهر للمستأجرين بعد الحفظ مباشرة.',
  },
];

export default function HostLanding({ onStart }: Props) {
  const [type, setType] = useState<ListingType>('shop');
  const [size, setSize] = useState(100);
  const [zone, setZone] = useState(HOST_ZONE_NAMES[0]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const estimate = estimateMonthly(type, zone, size);

  return (
    <div className="host-page">
      <div className="host-container">
        <h1 className="host-hero-title">مكانك ممكن يكسبك</h1>
        <p className="host-hero-sub">
          حوّل المحل أو الجراج الفاضي لدخل شهري ثابت. انشر إعلانك في دقائق واستقبل العروض من مستأجرين جادين.
        </p>

        <div className="host-hero-art">
          <div className="host-hero-tile">
            <SceneArt kind="shop" seed="host-hero-shop" />
          </div>
          <div className="host-hero-tile">
            <SceneArt kind="garage" seed="host-hero-garage" />
          </div>
        </div>

        <section className="host-estimator" aria-label="حاسبة الأرباح التقديرية">
          <h2 className="host-estimator-title">احسب أرباحك التقريبية</h2>

          <div className="host-type-toggle" role="group" aria-label="نوع المكان">
            <button
              type="button"
              className={`host-type-btn ${type === 'shop' ? 'is-active' : ''}`}
              onClick={() => setType('shop')}
              aria-pressed={type === 'shop'}
            >
              محل
            </button>
            <button
              type="button"
              className={`host-type-btn ${type === 'garage' ? 'is-active' : ''}`}
              onClick={() => setType('garage')}
              aria-pressed={type === 'garage'}
            >
              جراج
            </button>
          </div>

          <label className="filters-field host-field">
            <span className="filters-field-label">
              المنطقة: <strong className="host-zone-name">{zone}</strong>
            </span>
            <select
              className="filters-input"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              aria-label="منطقة المكان"
            >
              {HOST_ZONE_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <div className="host-slider-block">
            <div className="host-slider-head">
              <span>مساحة المكان</span>
              <strong>{formatNumber(size)} م²</strong>
            </div>
            <input
              type="range"
              className="filters-slider"
              min={20}
              max={500}
              step={10}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              aria-label="مساحة المكان بالمتر المربع"
            />
            <div className="filters-slider-scale" aria-hidden="true">
              <span>20 م²</span>
              <span>500 م²</span>
            </div>
          </div>

          <div className="host-estimate-result">
            <span className="host-estimate-label">تقدر تكسب تقريباً</span>
            <span className="host-estimate-value">حوالي {formatNumber(estimate)} ج/شهر</span>
            <span className="host-estimate-note">تقدير تجريبي بناءً على متوسط أسعار المنطقة — مش وعد بدخل مؤكد</span>
          </div>
        </section>

        <section className="host-steps" aria-label="خطوات نشر الإعلان">
          {STEPS.map((step, i) => (
            <div key={step.title} className="host-step-card">
              <span className="host-step-number">{i + 1}</span>
              <h3 className="host-step-title">{step.title}</h3>
              <p className="host-step-text">{step.text}</p>
            </div>
          ))}
        </section>

        <section className="host-faq" aria-label="الأسئلة الشائعة">
          <h2 className="host-faq-title">أسئلة شائعة</h2>
          {FAQS.map((faq, i) => {
            const open = openFaq === i;
            return (
              <div key={faq.q} className="host-faq-item">
                <button
                  type="button"
                  className="host-faq-q"
                  onClick={() => setOpenFaq(open ? null : i)}
                  aria-expanded={open}
                >
                  <span>{faq.q}</span>
                  <span className={`host-faq-chevron ${open ? 'is-open' : ''}`} aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </span>
                </button>
                {open && <p className="host-faq-a">{faq.a}</p>}
              </div>
            );
          })}
        </section>

        <div className="host-cta-wrap">
          <button type="button" className="host-cta-btn" onClick={onStart}>
            ابدأ الإعلان
          </button>
          <p className="host-cta-note">النشر تجريبي في هذه النسخة — بيانات الإعلانات للعرض فقط</p>
        </div>
      </div>
    </div>
  );
}
