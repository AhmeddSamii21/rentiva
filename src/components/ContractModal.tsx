import { useEffect, useRef, useState } from 'react';
import { formatNumber, type Listing } from '../data/listings';
import { activityName, placeNameFor, useLang } from '../data/i18n';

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


const CLAUSES_EN: { title: string; text: string }[] = [
  {
    title: 'Use',
    text: 'The place must be used only for the agreed purpose — the commercial activity stated in this sample — and the activity may not be changed or sublet without the first party\'s written approval.',
  },
  {
    title: 'Maintenance',
    text: 'The tenant bears minor routine maintenance inside the place, while the owner bears repair of major defects in the structure and core utilities unless caused by misuse.',
  },
  {
    title: 'Termination',
    text: 'Either party may terminate with written notice at least two months before the agreed end, handing over the keys and drawing up a handover record on vacating.',
  },
  {
    title: 'Deposit',
    text: 'Any overdue amounts or damage beyond normal use is deducted from the deposit; the balance is refunded to the tenant at term end once the place is handed over as agreed.',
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
  const { lang } = useLang();
  const en = lang === 'en';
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
      setSignError(en ? 'Draw your signature on the pad first' : 'ارسم توقيعك على اللوحة الأول');
      return;
    }
    if (!signerName.trim()) {
      setSignError(en ? 'Enter your full name first' : 'اكتب اسمك الكامل الأول');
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
  const DURATIONS_EN: Record<string, string> = { '1': '1 year', '2': '2 years', '3': '3 years' };
  const durationLabel = en ? DURATIONS_EN[duration] ?? '1 year' : DURATIONS.find((d) => d.value === duration)?.label ?? 'سنة';
  const typeLabel = en ? (listing.type === 'shop' ? 'commercial shop' : 'garage') : listing.type === 'shop' ? 'محل تجاري' : 'جراج';
  const clauses = en ? CLAUSES_EN : CLAUSES;
  const startLabel = startDate ? startDate.replaceAll('-', '/') : '…………/…………/……';

  return (
    <div className="login-backdrop" onClick={onClose} role="presentation">
      <div
        className="login-modal contract-modal"
        role="dialog"
        aria-modal="true"
        aria-label={en ? 'Sample contract' : 'عقد نموذجي'}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="login-close" onClick={onClose} aria-label={en ? 'Close' : 'إغلاق'}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <h2 className="login-title contract-title">{en ? 'Sample contract' : 'عقد نموذجي'}</h2>

        <div className="contract-controls">
          <label className="filters-field">
            <span className="filters-field-label">{en ? 'Contract duration' : 'مدة العقد'}</span>
            <select
              className="filters-input contract-select"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              aria-label={en ? 'Contract duration' : 'مدة العقد'}
            >
              {DURATIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <label className="filters-field">
            <span className="filters-field-label">{en ? 'Contract start date' : 'تاريخ بداية العقد'}</span>
            <input
              type="date"
              lang={en ? 'en-EG' : 'ar-EG'}
              className="filters-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label={en ? 'Contract start date' : 'تاريخ بداية العقد'}
            />
          </label>
        </div>

        <div className="contract-print">
          <p className="contract-demo-label">{en ? 'Guidance demo sample — not a legal contract' : 'نموذج استرشادي تجريبي، مش عقد قانوني'}</p>

          <h3 className="contract-doc-title">{en ? `Lease contract — ${typeLabel}` : `عقد إيجار ${typeLabel}`}</h3>

          <p className="contract-line">
            <strong>{en ? 'First party (landlord):' : 'الطرف الأول (المالك):'}</strong> …………………………………… — {en ? 'National ID:' : 'الرقم القومي:'} …………………………
          </p>
          <p className="contract-line">
            <strong>{en ? 'Second party (tenant):' : 'الطرف الثاني (المستأجر):'}</strong> …………………………………… — {en ? 'National ID:' : 'الرقم القومي:'} …………………………
          </p>

          <p className="contract-line">
            {en
              ? <>The parties agreed to lease a {typeLabel} at: {listing.title} — {placeNameFor(listing.area, lang)}, {placeNameFor(listing.city, lang)}, measuring {formatNumber(listing.sizeM2)} m², for use in activity: {activityName(listing.activity, lang)}.</>
              : <>اتفق الطرفان على إيجار {typeLabel} بعنوان: {listing.title} — {listing.area}، {listing.city}، بمساحة {formatNumber(listing.sizeM2)} م²، وذلك للاستخدام في نشاط: {listing.activity}.</>}
          </p>

          <ul className="contract-facts">
            <li>
              <span>{en ? 'Monthly rent' : 'الإيجار الشهري'}</span>
              <strong>{en ? `EGP ${formatNumber(monthlyRent)}` : `${formatNumber(monthlyRent)} ج`}</strong>
            </li>
            <li>
              <span>{en ? `Deposit (${listing.depositMonths} × month)` : `مبلغ التأمين (${listing.depositMonths} × شهر)`}</span>
              <strong>{en ? `EGP ${formatNumber(deposit)}` : `${formatNumber(deposit)} ج`}</strong>
            </li>
            <li>
              <span>{en ? 'Contract duration' : 'مدة العقد'}</span>
              <strong>{durationLabel}</strong>
            </li>
            <li>
              <span>{en ? 'Starts on' : 'يبدأ من تاريخ'}</span>
              <strong>{startLabel}</strong>
            </li>
          </ul>

          <h4 className="contract-clauses-title">{en ? 'Key clauses' : 'البنود الأساسية'}</h4>
          <ol className="contract-clauses">
            {clauses.map((clause) => (
              <li key={clause.title}>
                <strong>{clause.title}:</strong> {clause.text}
              </li>
            ))}
          </ol>

          <div className="contract-signatures">
            <p>
              <strong>{en ? 'First party signature (landlord):' : 'توقيع الطرف الأول (المالك):'}</strong> …………………………
            </p>
            <div>
              <p>
                <strong>{en ? 'Second party signature (tenant):' : 'توقيع الطرف الثاني (المستأجر):'}</strong> {signature ? signature.name : '…………………………'}
              </p>
              {signature && (
                <div className="contract-signature-block">
                  <img src={signature.img} alt={en ? `Signature of ${signature.name}` : `توقيع ${signature.name}`} className="contract-signature-img" />
                  <p className="contract-signature-date">{en ? `Signed on ${signature.dateLabel}` : `تم التوقيع في ${signature.dateLabel}`}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="signature-pad-section">
          <h3 className="contract-clauses-title signature-pad-title">{en ? 'Demo electronic signature' : 'توقيع إلكتروني تجريبي'}</h3>
          <label className="filters-field">
            <span className="filters-field-label">{en ? 'Tenant name (signer)' : 'اسم المستأجر (الموقّع)'}</span>
            <input
              type="text"
              className="filters-input"
              placeholder={en ? 'Enter your full name' : 'اكتب اسمك الكامل'}
              value={signerName}
              onChange={(e) => setSignerName(e.target.value)}
              aria-label={en ? 'Signer tenant name' : 'اسم المستأجر الموقّع'}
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
            aria-label={en ? 'Signature pad — draw your signature here' : 'لوحة التوقيع — ارسم توقيعك هنا'}
          />
          <p className="signature-pad-note">{en ? 'Draw with mouse or touch — the demo signature is stored only on your device.' : 'ارسم توقيعك بالماوس أو اللمس — التوقيع التجريبي يُحفظ على جهازك فقط.'}</p>
          {signError && <p className="login-error">{signError}</p>}
          <div className="signature-actions">
            <button type="button" className="offer-reject-btn" onClick={clearPad}>
              {en ? 'Clear and redraw' : 'مسح وإعادة الرسم'}
            </button>
            <button type="button" className="login-continue-btn signature-sign-btn" onClick={signContract}>
              {en ? 'Sign' : 'وقّع'}
            </button>
          </div>
          {signature && <p className="signature-saved-note">{en ? `✓ Signature saved under ${signature.name} on ${signature.dateLabel} — it will appear in the downloaded copy.` : `✓ تم حفظ التوقيع باسم ${signature.name} في ${signature.dateLabel} — هيظهر في النسخة المنزلة.`}</p>}
        </div>

        <button type="button" className="login-continue-btn contract-print-btn" onClick={() => window.print()}>
          {en ? 'Download a copy' : 'نزّل نسخة'}
        </button>
      </div>
    </div>
  );
}
