import { useEffect, useRef, useState } from 'react';
import { formatNumber, type Listing } from '../data/listings';

interface Props {
  listing: Listing | null;
  agreedRent?: number;
  onClose: () => void;
}

const DURATIONS = [
  { value: '1', label: 'سنة' },
  { value: '2', label: 'سنتين' },
  { value: '3', label: '3 سنين' },
];

const CLAUSES: { title: string; text: string }[] = [
  {
    title: 'الاستخدام',
    text: 'يُستخدم المكان في الغرض المتفق عليه فقط، وهو النشاط التجاري الموضح في هذا النموذج، ولا يجوز تغيير النشاط أو التأجير من الباطن دون موافقة كتابية من الطرف الأول.',
  },
  {
    title: 'الصيانة',
    text: 'يتحمّل المستأجر الصيانة الدورية البسيطة داخل المكان، بينما يتحمّل المالك إصلاح الأعطال الجوهرية في الهيكل والشبكات الأساسية ما لم تنتج عن سوء استخدام.',
  },
  {
    title: 'الإنهاء',
    text: 'يحق لأي طرف إنهاء التعاقد بإخطار كتابي قبل الموعد المتفق عليه بمدة لا تقل عن شهرين، على أن تُسلّم المفاتيح ويُحرر محضر استلام عند الإخلاء.',
  },
  {
    title: 'التأمين',
    text: 'يُخصم من مبلغ التأمين أي مستحقات متأخرة أو تلفيات تتجاوز الاستخدام الطبيعي، ويُسترد الباقي للمستأجر عند انتهاء المدة وتسليم المكان بحالته المتفق عليها.',
  },
];

function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

interface SavedSignature {
  img: string;
  name: string;
  dateLabel: string;
}

export default function ContractModal({ listing, agreedRent, onClose }: Props) {
  const [duration, setDuration] = useState('1');
  const [startDate, setStartDate] = useState(todayIso());
  const [signerName, setSignerName] = useState('');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [signError, setSignError] = useState('');
  const [signature, setSignature] = useState<SavedSignature | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!listing) return;
    try {
      const raw = localStorage.getItem(`rentiva-signature-${listing.id}`);
      setSignature(raw ? (JSON.parse(raw) as SavedSignature) : null);
    } catch {
      setSignature(null);
    }
    setHasDrawn(false);
    setSignError('');
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [listing]);

  const canvasPos = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.PointerEvent) => {
    drawingRef.current = true;
    lastPosRef.current = canvasPos(e);
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
  };

  const moveDraw = (e: React.PointerEvent) => {
    if (!drawingRef.current || !lastPosRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pos = canvasPos(e);
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#222222';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPosRef.current = pos;
    setHasDrawn(true);
  };

  const endDraw = () => {
    drawingRef.current = false;
    lastPosRef.current = null;
  };

  const clearPad = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    setSignError('');
    if (listing) {
      try {
        localStorage.removeItem(`rentiva-signature-${listing.id}`);
      } catch {
        /* التخزين المحلي غير متاح */
      }
    }
    setSignature(null);
  };

  const signContract = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) {
      setSignError('ارسم توقيعك على اللوحة الأول');
      return;
    }
    if (!signerName.trim()) {
      setSignError('اكتب اسمك الكامل الأول');
      return;
    }
    if (!listing) return;
    const now = new Date();
    const dateLabel = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    const record: SavedSignature = { img: canvas.toDataURL('image/png'), name: signerName.trim(), dateLabel };
    try {
      localStorage.setItem(`rentiva-signature-${listing.id}`, JSON.stringify(record));
    } catch {
      /* التخزين المحلي غير متاح */
    }
    setSignature(record);
    setSignError('');
  };

  useEffect(() => {
    if (!listing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [listing, onClose]);

  useEffect(() => {
    if (listing) {
      setDuration('1');
      setStartDate(todayIso());
    }
  }, [listing]);

  if (!listing) return null;

  const monthlyRent = agreedRent ?? listing.monthlyRent;
  const deposit = listing.depositMonths * monthlyRent;
  const durationLabel = DURATIONS.find((d) => d.value === duration)?.label ?? 'سنة';
  const typeLabel = listing.type === 'shop' ? 'محل تجاري' : 'جراج';
  const startLabel = startDate ? startDate.replaceAll('-', '/') : '…………/…………/……';

  return (
    <div className="login-backdrop" onClick={onClose} role="presentation">
      <div
        className="login-modal contract-modal"
        role="dialog"
        aria-modal="true"
        aria-label="عقد نموذجي"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="login-close" onClick={onClose} aria-label="إغلاق">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <h2 className="login-title contract-title">عقد نموذجي</h2>

        <div className="contract-controls">
          <label className="filters-field">
            <span className="filters-field-label">مدة العقد</span>
            <select
              className="filters-input contract-select"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              aria-label="مدة العقد"
            >
              {DURATIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <label className="filters-field">
            <span className="filters-field-label">تاريخ بداية العقد</span>
            <input
              type="date"
              lang="ar-EG"
              className="filters-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="تاريخ بداية العقد"
            />
          </label>
        </div>

        <div className="contract-print">
          <p className="contract-demo-label">نموذج استرشادي تجريبي، مش عقد قانوني</p>

          <h3 className="contract-doc-title">عقد إيجار {typeLabel}</h3>

          <p className="contract-line">
            <strong>الطرف الأول (المالك):</strong> …………………………………… — الرقم القومي: …………………………
          </p>
          <p className="contract-line">
            <strong>الطرف الثاني (المستأجر):</strong> …………………………………… — الرقم القومي: …………………………
          </p>

          <p className="contract-line">
            اتفق الطرفان على إيجار {typeLabel} بعنوان: {listing.title} — {listing.area}، {listing.city}،
            بمساحة {formatNumber(listing.sizeM2)} م²، وذلك للاستخدام في نشاط: {listing.activity}.
          </p>

          <ul className="contract-facts">
            <li>
              <span>الإيجار الشهري</span>
              <strong>{formatNumber(monthlyRent)} ج</strong>
            </li>
            <li>
              <span>مبلغ التأمين ({listing.depositMonths} × شهر)</span>
              <strong>{formatNumber(deposit)} ج</strong>
            </li>
            <li>
              <span>مدة العقد</span>
              <strong>{durationLabel}</strong>
            </li>
            <li>
              <span>يبدأ من تاريخ</span>
              <strong>{startLabel}</strong>
            </li>
          </ul>

          <h4 className="contract-clauses-title">البنود الأساسية</h4>
          <ol className="contract-clauses">
            {CLAUSES.map((clause) => (
              <li key={clause.title}>
                <strong>{clause.title}:</strong> {clause.text}
              </li>
            ))}
          </ol>

          <div className="contract-signatures">
            <p>
              <strong>توقيع الطرف الأول (المالك):</strong> …………………………
            </p>
            <div>
              <p>
                <strong>توقيع الطرف الثاني (المستأجر):</strong> {signature ? signature.name : '…………………………'}
              </p>
              {signature && (
                <div className="contract-signature-block">
                  <img src={signature.img} alt={`توقيع ${signature.name}`} className="contract-signature-img" />
                  <p className="contract-signature-date">تم التوقيع في {signature.dateLabel}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="signature-pad-section">
          <h3 className="contract-clauses-title signature-pad-title">توقيع إلكتروني تجريبي</h3>
          <label className="filters-field">
            <span className="filters-field-label">اسم المستأجر (الموقّع)</span>
            <input
              type="text"
              className="filters-input"
              placeholder="اكتب اسمك الكامل"
              value={signerName}
              onChange={(e) => setSignerName(e.target.value)}
              aria-label="اسم المستأجر الموقّع"
            />
          </label>
          <canvas
            ref={canvasRef}
            width={560}
            height={180}
            className="signature-canvas"
            onPointerDown={startDraw}
            onPointerMove={moveDraw}
            onPointerUp={endDraw}
            onPointerLeave={endDraw}
            aria-label="لوحة التوقيع — ارسم توقيعك هنا"
          />
          <p className="signature-pad-note">ارسم توقيعك بالماوس أو اللمس — التوقيع التجريبي يُحفظ على جهازك فقط.</p>
          {signError && <p className="login-error">{signError}</p>}
          <div className="signature-actions">
            <button type="button" className="offer-reject-btn" onClick={clearPad}>
              مسح وإعادة الرسم
            </button>
            <button type="button" className="login-continue-btn signature-sign-btn" onClick={signContract}>
              وقّع
            </button>
          </div>
          {signature && <p className="signature-saved-note">✓ تم حفظ التوقيع باسم {signature.name} في {signature.dateLabel} — هيظهر في النسخة المنزلة.</p>}
        </div>

        <button type="button" className="login-continue-btn contract-print-btn" onClick={() => window.print()}>
          نزّل نسخة
        </button>
      </div>
    </div>
  );
}
