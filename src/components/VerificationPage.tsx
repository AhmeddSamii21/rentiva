import { useState, type FormEvent } from 'react';
import type { DemoUser } from '../data/listings';
import type { Verification } from '../data/social';
import EmptyState from './EmptyState';
import { useLang } from '../data/i18n';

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
  const { lang } = useLang();
  const en = lang === 'en';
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
          <h1 className="favorites-h1">{en ? 'Verify account' : 'توثيق الحساب'}</h1>
          <div className="favorites-empty">
            <EmptyState kind="key" />
            <h2 className="favorites-h2">{en ? 'Log in to verify your account' : 'سجّل دخولك عشان توثّق حسابك'}</h2>
            <p className="favorites-muted">
              {en
                ? 'Verification makes your listings and requests more trusted by the other side.'
                : 'التوثيق بيخلي إعلاناتك وطلباتك موثوقة أكتر عند الطرف التاني.'}
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              {en ? 'Log in' : 'تسجيل الدخول'}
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
          <h1 className="favorites-h1">{en ? 'Verify account' : 'توثيق الحساب'}</h1>
          <div className="verification-status-card">
            <span className={`offer-status-chip ${verified ? 'is-preliminary' : 'is-counter'}`}>
              {verified ? (en ? 'Verified' : 'موثّق') : en ? 'Under review' : 'قيد المراجعة'}
            </span>
            <p className="verification-status-name">{verification.name}</p>
            <p className="verification-status-line">
              {en ? 'Type: ' : 'النوع: '}{verification.role === 'owner' ? (en ? 'Landlord' : 'مالك') : en ? 'Tenant' : 'مستأجر'}
            </p>
            <p className="verification-status-line">{en ? 'National ID: ' : 'الرقم القومي: '}{verification.maskedId}</p>
            <p className="verification-status-note">
              {verified
                ? en
                  ? 'Your account is verified, and the badge shows in the menu and on your listings.'
                  : 'حسابك موثّق، والشارة ظاهرة في القائمة وعلى إعلاناتك.'
                : en
                  ? 'Your request was received and is being reviewed — demo verification completes automatically in moments.'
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
      setError(en ? 'Enter your full name first' : 'اكتب الاسم الكامل الأول');
      return;
    }
    if (digits.length !== 14) {
      setError(en ? 'The national ID must be exactly 14 digits' : 'الرقم القومي لازم يكون 14 رقم بالظبط');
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
        <span className="verification-file-name">{fileName || (en ? 'Choose an image (demo)' : 'اختر صورة (تجريبي)')}</span>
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
        <h1 className="favorites-h1">{en ? 'Verify account' : 'توثيق الحساب'}</h1>
        <p className="favorites-muted verification-intro">
          {en
            ? 'Complete your details so the "Verified" badge appears on you. This demo version never stores your ID photo or full national ID — only the last 4 digits.'
            : 'أكمل بياناتك عشان يظهر عليك شارة «موثّق». النسخة التجريبية لا تخزّن صورة بطاقتك ولا رقمك القومي كاملاً — بنحتفظ بآخر 4 أرقام بس.'}
        </p>

        <form className="add-listing-form verification-form" onSubmit={submit} noValidate>
          <div className="host-type-toggle" role="group" aria-label={en ? 'Account type' : 'نوع الحساب'}>
            <button
              type="button"
              className={`host-type-btn ${role === 'owner' ? 'is-active' : ''}`}
              onClick={() => setRole('owner')}
              aria-pressed={role === 'owner'}
            >
              {en ? 'Landlord' : 'مالك'}
            </button>
            <button
              type="button"
              className={`host-type-btn ${role === 'tenant' ? 'is-active' : ''}`}
              onClick={() => setRole('tenant')}
              aria-pressed={role === 'tenant'}
            >
              {en ? 'Tenant' : 'مستأجر'}
            </button>
          </div>

          <label className="filters-field">
            <span className="filters-field-label">{en ? 'Full name' : 'الاسم الكامل'}</span>
            <input
              type="text"
              className="filters-input"
              placeholder={en ? 'Example: Ahmed Mohamed Ali' : 'مثال: أحمد محمد علي'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label={en ? 'Full name' : 'الاسم الكامل'}
            />
          </label>

          <label className="filters-field">
            <span className="filters-field-label">{en ? 'National ID (14 digits)' : 'الرقم القومي (14 رقم)'}</span>
            <input
              type="text"
              inputMode="numeric"
              className="filters-input"
              placeholder={en ? 'Enter the 14-digit number' : 'اكتب الرقم المكوّن من 14 رقم'}
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value)}
              aria-label={en ? 'National ID' : 'الرقم القومي'}
            />
            <span className="verification-hint">{en ? 'Demo only — the full number is never stored.' : 'للتجربة فقط — مش هيتخزن الرقم كاملاً أبداً.'}</span>
          </label>

          <div className="verification-uploads">
            {fileField(en ? 'National ID photo (front)' : 'صورة الرقم القومي (الوجه)', idFrontName, setIdFrontName)}
            {fileField(en ? 'National ID photo (back)' : 'صورة الرقم القومي (الظهر)', idBackName, setIdBackName)}
            {role === 'owner' && fileField(en ? 'Proof of ownership (contract or utility bill)' : 'إثبات ملكية المكان (عقد أو إيصال مرافق)', ownershipName, setOwnershipName)}
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-continue-btn verification-submit">
            {en ? 'Submit for review' : 'إرسال للمراجعة'}
          </button>
        </form>
      </div>
    </div>
  );
}
