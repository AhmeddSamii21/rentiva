import { useEffect, useState } from 'react';
import { formatNumber } from '../data/listings';
import type { PaymentMethod } from '../data/money';
import { useLang } from '../data/i18n';

export interface PaymentIntent {
  title: string;
  amount: number;
  purposeLabel: string;
}

interface Props {
  intent: PaymentIntent | null;
  onClose: () => void;
  onSubmit: (method: PaymentMethod, receiptName: string) => void;
}

const METHOD_INSTRUCTIONS: Record<PaymentMethod, string> = {
  instapay:
    'حوّل المبلغ على عنوان إنستا باي الموضح عند الإتمام التجريبي، وارفع صورة الإيصال. لن تتم أي عملية تحويل حقيقية.',
  wallet: 'ادفع من محفظتك الإلكترونية المسجلة على نفس الرقم، وارفع صورة تأكيد العملية. لن تتم أي عملية دفع حقيقية.',
  card: 'اختر «كارت بنكي» للدفع التجريبي — لا تكتب أي بيانات كارت حقيقية أبداً في هذه النسخة.',
};

const METHOD_INSTRUCTIONS_EN: Record<PaymentMethod, string> = {
  instapay:
    'Transfer the amount to the InstaPay address shown for this demo checkout, and upload the receipt image. No real transfer will happen.',
  wallet: 'Pay from the e-wallet registered on the same number, and upload a screenshot of the confirmation. No real payment will happen.',
  card: 'Choose "Bank card" for the demo payment — never enter real card details in this version.',
};

export default function PaymentModal({ intent, onClose, onSubmit }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [method, setMethod] = useState<PaymentMethod>('instapay');
  const [receiptName, setReceiptName] = useState('');

  useEffect(() => {
    if (intent) {
      setMethod('instapay');
      setReceiptName('');
    }
  }, [intent]);

  useEffect(() => {
    if (!intent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [intent, onClose]);

  if (!intent) return null;

  const methods: { key: PaymentMethod; label: string }[] = [
    { key: 'instapay', label: 'InstaPay' },
    { key: 'wallet', label: en ? 'E-wallet' : 'محفظة إلكترونية' },
    { key: 'card', label: en ? 'Bank card (demo)' : 'كارت بنكي (تجريبي)' },
  ];

  return (
    <div className="login-backdrop" onClick={onClose} role="presentation">
      <div
        className="login-modal payment-modal"
        role="dialog"
        aria-modal="true"
        aria-label={en ? 'Demo checkout' : 'إتمام الدفع التجريبي'}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="login-close" onClick={onClose} aria-label={en ? 'Close' : 'إغلاق'}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <h2 className="info-modal-title">{intent.title}</h2>
        <p className="payment-pourpose">{intent.purposeLabel}</p>
        <p className="payment-amount">{en ? `EGP ${formatNumber(intent.amount)}` : `${formatNumber(intent.amount)} ج`}</p>
        <p className="payment-demo-note">{en ? 'Demo payment — no real transaction and no real bank details are requested.' : 'دفع تجريبي — لن تتم أي عملية حقيقية ولن تُطلب بيانات بنكية حقيقية.'}</p>

        <div className="report-reasons" role="radiogroup" aria-label={en ? 'Payment method' : 'طريقة الدفع'}>
          {methods.map((option) => (
            <label key={option.key} className={`report-reason-row ${method === option.key ? 'is-checked' : ''}`}>
              <input
                type="radio"
                name="payment-method"
                checked={method === option.key}
                onChange={() => setMethod(option.key)}
                aria-label={option.label}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>

        <p className="payment-instructions">{en ? METHOD_INSTRUCTIONS_EN[method] : METHOD_INSTRUCTIONS[method]}</p>

        <label className="verification-upload payment-upload">
          <span className="filters-field-label">{en ? 'Receipt image (optional — demo)' : 'صورة الإيصال (اختياري — تجريبي)'}</span>
          <span className="verification-upload-box">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 16V4M7.5 8L12 3.5 16.5 8M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
            </svg>
            <span className="verification-file-name">{receiptName || (en ? 'Upload the receipt image (file name only)' : 'ارفع صورة الإيصال (اسم الملف فقط)')}</span>
          </span>
          <input
            type="file"
            accept="image/*"
            className="verification-file-input"
            onChange={(e) => setReceiptName(e.target.value.split(/[\\/]/).pop() ?? '')}
            aria-label={en ? 'Receipt image' : 'صورة الإيصال'}
          />
        </label>

        <button
          type="button"
          className="login-continue-btn payment-submit-btn"
          onClick={() => onSubmit(method, receiptName)}
        >
          {en ? 'Confirm demo payment' : 'تأكيد الدفع التجريبي'}
        </button>
      </div>
    </div>
  );
}
