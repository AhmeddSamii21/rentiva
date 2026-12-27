import { useState, type FormEvent } from 'react';
import type { DemoUser } from '../data/listings';
import type { Verification } from '../data/social';
import EmptyState from './EmptyState';

export interface VerificationInput {
  name: string;
  role: 'owner' | 'tenant';
  nationalIdLast4: string;
}

interface Props {
  user: DemoUser | null;
  verification: Verification | null;
  onSubmitVerification: (input: VerificationInput) => void;
  onLoginClick: () => void;
}

export default function VerificationPage({ user, verification, onSubmitVerification, onLoginClick }: Props) {
  const [role, setRole] = useState<'owner' | 'tenant'>('owner');
  const [name, setName] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [idFrontName, setIdFrontName] = useState('');
  const [idBackName, setIdBackName] = useState('');
  const [ownershipName, setOwnershipName] = useState('');
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">توثيق الحساب</h1>
          <div className="favorites-empty">
            <EmptyState kind="key" />
            <h2 className="favorites-h2">سجّل دخولك عشان توثّق حسابك</h2>
            <p className="favorites-muted">
              التوثيق بيخلي إعلاناتك وطلباتك موثوقة أكتر عند الطرف التاني.
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              تسجيل الدخول
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (verification) {
    const verified = verification.status === 'verified';
    return (
      <div className="favorites-page">
        <div className="verification-container">
          <h1 className="favorites-h1">توثيق الحساب</h1>
          <div className="verification-status-card">
            <span className={`offer-status-chip ${verified ? 'is-preliminary' : 'is-counter'}`}>
              {verified ? 'موثّق' : 'قيد المراجعة'}
            </span>
            <p className="verification-status-name">{verification.name}</p>
            <p className="verification-status-line">
              النوع: {verification.role === 'owner' ? 'مالك' : 'مستأجر'}
            </p>
            <p className="verification-status-line">الرقم القومي: {verification.maskedId}</p>
            <p className="verification-status-note">
              {verified
                ? 'حسابك موثّق، والشارة ظاهرة في القائمة وعلى إعلاناتك.'
                : 'طلبك وصل وهيتراجع — التوثيق التجريبي بيتم تلقائياً بعد لحظات.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const digits = nationalId.replace(/\D/g, '');
    if (!trimmedName) {
      setError('اكتب الاسم الكامل الأول');
      return;
    }
    if (digits.length !== 14) {
      setError('الرقم القومي لازم يكون 14 رقم بالظبط');
      return;
    }
    setError('');
    onSubmitVerification({ name: trimmedName, role, nationalIdLast4: digits.slice(-4) });
  };

  const fileField = (
    label: string,
    fileName: string,
    setFileName: (value: string) => void,
  ) => (
    <label className="verification-upload">
      <span className="filters-field-label">{label}</span>
      <span className="verification-upload-box">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 16V4M7.5 8L12 3.5 16.5 8M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
        </svg>
        <span className="verification-file-name">{fileName || 'اختر صورة (تجريبي)'}</span>
      </span>
      <input
        type="file"
        accept="image/*"
        className="verification-file-input"
        onChange={(e) => setFileName(e.target.value.split(/[\\/]/).pop() ?? '')}
        aria-label={label}
      />
    </label>
  );

  return (
    <div className="favorites-page">
      <div className="verification-container">
        <h1 className="favorites-h1">توثيق الحساب</h1>
        <p className="favorites-muted verification-intro">
          أكمل بياناتك عشان يظهر عليك شارة «موثّق». النسخة التجريبية لا تخزّن صورة بطاقتك ولا رقمك القومي كاملاً — بنحتفظ بآخر 4 أرقام بس.
        </p>

        <form className="add-listing-form verification-form" onSubmit={submit} noValidate>
          <div className="host-type-toggle" role="group" aria-label="نوع الحساب">
            <button
              type="button"
              className={`host-type-btn ${role === 'owner' ? 'is-active' : ''}`}
              onClick={() => setRole('owner')}
              aria-pressed={role === 'owner'}
            >
              مالك
            </button>
            <button
              type="button"
              className={`host-type-btn ${role === 'tenant' ? 'is-active' : ''}`}
              onClick={() => setRole('tenant')}
              aria-pressed={role === 'tenant'}
            >
              مستأجر
            </button>
          </div>

          <label className="filters-field">
            <span className="filters-field-label">الاسم الكامل</span>
            <input
              type="text"
              className="filters-input"
              placeholder="مثال: أحمد محمد علي"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label="الاسم الكامل"
            />
          </label>

          <label className="filters-field">
            <span className="filters-field-label">الرقم القومي (14 رقم)</span>
            <input
              type="text"
              inputMode="numeric"
              className="filters-input"
              placeholder="اكتب الرقم المكوّن من 14 رقم"
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value)}
              aria-label="الرقم القومي"
            />
            <span className="verification-hint">للتجربة فقط — مش هيتخزن الرقم كاملاً أبداً.</span>
          </label>

          <div className="verification-uploads">
            {fileField('صورة الرقم القومي (الوجه)', idFrontName, setIdFrontName)}
            {fileField('صورة الرقم القومي (الظهر)', idBackName, setIdBackName)}
            {role === 'owner' && fileField('إثبات ملكية المكان (عقد أو إيصال مرافق)', ownershipName, setOwnershipName)}
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-continue-btn verification-submit">
            إرسال للمراجعة
          </button>
        </form>
      </div>
    </div>
  );
}
