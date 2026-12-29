import { useMemo, useState, type FormEvent } from 'react';
import type { DemoUser } from '../data/listings';
import { useLang } from '../data/i18n';
import EmptyState from './EmptyState';

interface FaqItem {
  cat: string;
  q: { ar: string; en: string };
  a: { ar: string; en: string };
}

const CATEGORIES = {
  ar: ['الكل', 'الحجز', 'العروض', 'الدفع', 'التوثيق', 'الإلغاء'],
  en: ['All', 'Bookings', 'Offers', 'Payments', 'Verification', 'Cancellation'],
} as const;

const FAQS: FaqItem[] = [
  {
    cat: 'الحجز',
    q: { ar: 'إزاي بحجز معاينة؟', en: 'How do I book a viewing?' },
    a: {
      ar: 'افتح الإعلان، اختر يوماً متاحاً وميعاداً من تقويم المعاينة، ثم أكّد الحجز. الموعد بينحفظ في «طلبات المعاينة».',
      en: 'Open a listing, pick an available day and slot from the viewing calendar, then confirm. The viewing is saved to viewing requests.',
    },
  },
  {
    cat: 'الحجز',
    q: { ar: 'أقدر أغير أو ألغي المعاينة؟', en: 'Can I change or cancel a viewing?' },
    a: {
      ar: 'أيوه، من قسم المدفوعات والطلبات تقدر تلغي الحجز قبل موعده بدون أي رسوم في النسخة التجريبية.',
      en: 'Yes — cancel a booking before its time at no cost in this demo version.',
    },
  },
  {
    cat: 'العروض',
    q: { ar: 'إزاي أقدم عرض سعر؟', en: 'How do I make an offer?' },
    a: {
      ar: 'من صفحة الإعلان دوس «قدّم عرض سعر»، اكتب قيمتك الشهرية وأي رسالة للمالك، وهنبعتلك رد المالك خلال لحظات.',
      en: 'On the listing page tap “Make an offer”, enter your monthly amount and an optional message, and the owner replies shortly.',
    },
  },
  {
    cat: 'العروض',
    q: { ar: 'لو المالك رد بعرض مضاد أعمل إيه؟', en: 'What if the owner counters my offer?' },
    a: {
      ar: 'من «عروضي» تقدر تقبل العرض المضاد أو ترفضه، ولو قبلته تقدر تشوف العقد النموذجي وتدفع العمولة.',
      en: 'From “My offers” you can accept or reject the counter-offer; accepting unlocks the sample contract and commission payment.',
    },
  },
  {
    cat: 'الدفع',
    q: { ar: 'إزاي أدفع العمولة أو الاشتراك؟', en: 'How do I pay commission or a subscription?' },
    a: {
      ar: 'من «عروضي» أو «خطط الملاك» اختر طريقة الدفع التجريبية وارفع صورة إيصال — الحالة بتبقى «قيد التأكيد» ثم «تم الدفع».',
      en: 'From “My offers” or “Owner plans” pick a demo payment method and upload a receipt — it goes from pending to paid.',
    },
  },
  {
    cat: 'الدفع',
    q: { ar: 'هل الدفع حقيقي؟', en: 'Is the payment real?' },
    a: {
      ar: 'لأ، كل المدفوعات تجريبية ولا تُطلب أي بيانات بنكية حقيقية أبداً.',
      en: 'No — all payments are simulated and no real bank details are ever requested.',
    },
  },
  {
    cat: 'التوثيق',
    q: { ar: 'إزاي أوثّق حسابي؟', en: 'How do I verify my account?' },
    a: {
      ar: 'من «توثيق الحساب» املأ الاسم والرقم القومي (14 رقماً) وارفع صور البطاقة، ولو مالك ارفع إثبات ملكية. بنحفظ آخر 4 أرقام بس.',
      en: 'From “Verify account” enter your name and 14-digit national ID and upload ID photos (plus proof of ownership for owners). Only the last 4 digits are stored.',
    },
  },
  {
    cat: 'الإلغاء',
    q: { ar: 'إزاي بلغي حجز أو عرض؟', en: 'How do I cancel a booking or offer?' },
    a: {
      ar: 'الإلغاء بيتم من نفس الصفحة اللي حجزت منها، وبيوصل الطرف التاني إشعار فوري داخل المنصة.',
      en: 'Cancel from the same page you booked on, and the other side gets an in-app notification immediately.',
    },
  },
];

interface Ticket {
  id: string;
  number: string;
  title: string;
  message: string;
  status: string;
  ts: number;
}

interface Props {
  user: DemoUser | null;
  onLoginClick: () => void;
}

export default function HelpCenterPage({ user, onLoginClick }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(0);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [lastTicket, setLastTicket] = useState<Ticket | null>(null);

  const [tickets, setTickets] = useState<Ticket[]>(() => {
    try {
      const raw = localStorage.getItem('rentiva-tickets');
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? (parsed as Ticket[]) : [];
    } catch {
      return [];
    }
  });

  const categories = en ? CATEGORIES.en : CATEGORIES.ar;
  const filtered = useMemo(() => {
    const q = query.trim();
    return FAQS.filter((item) => {
      const catAr = item.cat;
      const catIndex = CATEGORIES.ar.indexOf(catAr as (typeof CATEGORIES.ar)[number]);
      if (category !== 0 && catIndex !== category) return false;
      if (!q) return true;
      return item.q.ar.includes(q) || item.q.en.toLowerCase().includes(q.toLowerCase()) || item.a.ar.includes(q);
    });
  }, [query, category]);

  const submitTicket = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const ticket: Ticket = {
      id: `t-${Date.now()}`,
      number: `TKT-${String(Date.now()).slice(-6)}`,
      title: name.trim() ? (en ? `Message from ${name.trim()}` : `رسالة من ${name.trim()}`) : en ? 'Support ticket' : 'تذكرة دعم',
      message: message.trim(),
      status: en ? 'New' : 'جديدة',
      ts: Date.now(),
    };
    const next = [ticket, ...tickets];
    setTickets(next);
    try {
      localStorage.setItem('rentiva-tickets', JSON.stringify(next));
    } catch {
      /* التخزين المحلي غير متاح */
    }
    setLastTicket(ticket);
    setMessage('');
  };

  if (!user) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">{en ? 'Help Center' : 'مركز المساعدة'}</h1>
          <div className="favorites-empty">
            <EmptyState kind="bell" />
            <h2 className="favorites-h2">{en ? 'Log in to contact support' : 'سجّل دخولك عشان تكلم الدعم'}</h2>
            <p className="favorites-muted">{en ? 'Open a support ticket and track it here.' : 'افتح تذكرة دعم وتابع حالتها من هنا.'}</p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              {en ? 'Log in' : 'تسجيل الدخول'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-page">
      <div className="help-container">
        <h1 className="favorites-h1">{en ? 'Help Center' : 'مركز المساعدة'}</h1>

        <input
          type="text"
          className="help-search-input"
          placeholder={en ? 'Search help…' : 'دوّر في المساعدة…'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={en ? 'Search help' : 'البحث في المساعدة'}
        />

        <div className="filter-chips-row help-categories" role="group" aria-label={en ? 'Categories' : 'تصنيفات'}>
          {categories.map((label, i) => (
            <button
              key={label}
              type="button"
              className={`filter-chip ${category === i ? 'is-active' : ''}`}
              onClick={() => setCategory(i)}
              aria-pressed={category === i}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="help-faq-list">
          {filtered.length === 0 ? (
            <p className="favorites-muted">{en ? 'No matching questions.' : 'ما فيش أسئلة مطابقة.'}</p>
          ) : (
            filtered.map((item) => (
              <article key={item.q.en} className="help-faq-card">
                <p className="help-faq-cat">{en ? CATEGORIES.en[CATEGORIES.ar.indexOf(item.cat as (typeof CATEGORIES.ar)[number])] : item.cat}</p>
                <h2 className="help-faq-q">{en ? item.q.en : item.q.ar}</h2>
                <p className="help-faq-a">{en ? item.a.en : item.a.ar}</p>
              </article>
            ))
          )}
        </div>

        <section className="add-listing-form help-contact-form">
          <h2 className="favorites-h2 help-contact-title">{en ? 'Contact us' : 'تواصل معانا'}</h2>
          <form onSubmit={submitTicket} className="maintenance-form">
            <label className="filters-field">
              <span className="filters-field-label">{en ? 'Your name (optional)' : 'اسمك (اختياري)'}</span>
              <input
                type="text"
                className="filters-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-label={en ? 'Your name' : 'اسمك'}
              />
            </label>
            <label className="filters-field">
              <span className="filters-field-label">{en ? 'How can we help?' : 'إزاي نقدر نساعدك؟'}</span>
              <textarea
                className="offer-textarea"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={en ? 'Describe your problem…' : 'اشرح مشكلتك…'}
                aria-label={en ? 'Your message' : 'رسالتك'}
              />
            </label>
            <button type="submit" className="login-continue-btn help-submit-btn" disabled={!message.trim()}>
              {en ? 'Send ticket' : 'ابعت التذكرة'}
            </button>
          </form>
          {lastTicket && (
            <p className="help-ticket-created">
              {en ? `Ticket ${lastTicket.number} created — we will reply in-app.` : `اتعملت التذكرة ${lastTicket.number} — هنرد عليك جوه المنصة.`}
            </p>
          )}
        </section>

        <section>
          <h2 className="favorites-h2">{en ? 'My tickets' : 'تذاكري'}</h2>
          {tickets.length === 0 ? (
            <p className="favorites-muted help-no-tickets">{en ? 'No tickets yet.' : 'لسه ما عندكش تذاكر.'}</p>
          ) : (
            <div className="dashboard-list">
              {tickets.map((ticket) => (
                <article key={ticket.id} className="dash-row-card">
                  <div className="dash-row-main">
                    <p className="dash-row-title">
                      {ticket.number} · {ticket.title}
                    </p>
                    <p className="dash-row-meta">{ticket.message}</p>
                  </div>
                  <span className="offer-status-chip is-counter">{ticket.status}</span>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
