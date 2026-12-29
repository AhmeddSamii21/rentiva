import { useEffect, useState } from 'react';
import { useLang } from '../data/i18n';

const REASONS = ['سعر وهمي', 'صور مش حقيقية', 'مكان مش موجود', 'طلب تحويل بره المنصة', 'غير ذلك'] as const;
const REASONS_EN = ['Fake price', 'Fake photos', 'Place does not exist', 'Asked to pay outside the platform', 'Other'] as const;

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (reason: string, note: string) => void;
}

export default function ReportModal({ open, onClose, onSubmit }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const reasons = en ? REASONS_EN : REASONS;
  const [reason, setReason] = useState<string>(REASONS[0]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="login-backdrop" onClick={onClose} role="presentation">
      <div
        className="login-modal report-modal"
        role="dialog"
        aria-modal="true"
        aria-label={en ? 'Report this listing' : 'بلّغ عن الإعلان'}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="login-close" onClick={onClose} aria-label={en ? 'Close' : 'إغلاق'}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <h2 className="info-modal-title report-title">{en ? 'Report this listing' : 'بلّغ عن الإعلان'}</h2>
        <p className="report-sub">{en ? 'Pick a reason and we will review it within two business days. This demo report is not sent anywhere real.' : 'اختر سبب البلاغ وهنراجعه خلال يومي عمل. البلاغ تجريبي ولا يُرسل لأي جهة حقيقية.'}</p>

        <div className="report-reasons" role="radiogroup" aria-label={en ? 'Report reason' : 'سبب البلاغ'}>
          {reasons.map((option, i) => (
            <label key={option} className={`report-reason-row ${reason === REASONS[i] ? 'is-checked' : ''}`}>
              <input
                type="radio"
                name="report-reason"
                checked={reason === REASONS[i]}
                onChange={() => setReason(REASONS[i])}
                aria-label={option}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>

        <label className="filters-field report-note-field">
          <span className="filters-field-label">{en ? 'Extra notes (optional)' : 'ملاحظات إضافية (اختياري)'}</span>
          <textarea
            className="offer-textarea"
            rows={3}
            placeholder={en ? 'Write any details that help the review…' : 'اكتب أي تفاصيل تساعدنا في المراجعة…'}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-label={en ? 'Report notes' : 'ملاحظات البلاغ'}
          />
        </label>

        <button
          type="button"
          className="login-continue-btn"
          onClick={() => {
            onSubmit(en ? REASONS_EN[REASONS.indexOf(reason as (typeof REASONS)[number])] ?? reason : reason, note.trim());
            setNote('');
            setReason(REASONS[0]);
            onClose();
          }}
        >
          {en ? 'Send report' : 'إرسال البلاغ'}
        </button>
      </div>
    </div>
  );
}
