import { useEffect, useState } from 'react';

const REASONS = ['سعر وهمي', 'صور مش حقيقية', 'مكان مش موجود', 'طلب تحويل بره المنصة', 'غير ذلك'];

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (reason: string, note: string) => void;
}

export default function ReportModal({ open, onClose, onSubmit }: Props) {
  const [reason, setReason] = useState(REASONS[0]);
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
        aria-label="بلّغ عن الإعلان"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="login-close" onClick={onClose} aria-label="إغلاق">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <h2 className="info-modal-title report-title">بلّغ عن الإعلان</h2>
        <p className="report-sub">اختر سبب البلاغ وهنراجعه خلال يومي عمل. البلاغ تجريبي ولا يُرسل لأي جهة حقيقية.</p>

        <div className="report-reasons" role="radiogroup" aria-label="سبب البلاغ">
          {REASONS.map((option) => (
            <label key={option} className={`report-reason-row ${reason === option ? 'is-checked' : ''}`}>
              <input
                type="radio"
                name="report-reason"
                checked={reason === option}
                onChange={() => setReason(option)}
                aria-label={option}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>

        <label className="filters-field report-note-field">
          <span className="filters-field-label">ملاحظات إضافية (اختياري)</span>
          <textarea
            className="offer-textarea"
            rows={3}
            placeholder="اكتب أي تفاصيل تساعدنا في المراجعة…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-label="ملاحظات البلاغ"
          />
        </label>

        <button
          type="button"
          className="login-continue-btn"
          onClick={() => {
            onSubmit(reason, note.trim());
            setNote('');
            setReason(REASONS[0]);
            onClose();
          }}
        >
          إرسال البلاغ
        </button>
      </div>
    </div>
  );
}
