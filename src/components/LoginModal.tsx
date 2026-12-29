import { useEffect, useState, type FormEvent } from 'react';
import type { DemoUser } from '../data/listings';
import { useLang } from '../data/i18n';

interface Props {
  open: boolean;
  onClose: () => void;
  onLogin: (user: DemoUser) => void;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true" focusable="false">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3A44" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4285F4" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.8l5.7 5.7c3.4-3.1 5.4-7.7 5.7-13.3.1-1.3-.1-2.6-.4-3.9z" />
      <path fill="#34A853" d="M6.3 33.3C9.7 39.7 16.3 44 24 44c5.2 0 9.6-1.7 12.8-4.7l-5.7-5.7C29.4 35.2 26.8 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.4 5.3z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12.152 6.896c-.948 0-2.415-.663-3.576-.663-1.742 0-3.346 1.15-4.208 2.516-1.596 2.776-1.325 8.1 1.411 12.326.941 1.55 2.312 3.486 3.885 3.486 1.039 0 1.588-.694 3.262-.694 1.602 0 2.058.694 3.3.694 1.573 0 2.596-2.184 3.537-3.734 1.109-1.949 1.664-3.895 1.664-3.895s-2.89-1.117-2.89-5.105c0-3.108 1.844-4.47 1.932-4.543-1.109-1.695-2.827-2.605-4.486-2.605-1.162 0-2.238.694-3.133.694-.895 0-1.973-.677-3.177-.677-1.742 0-3.346 1.15-4.208 2.516-1.596 2.776-1.325 8.1 1.411 12.326.941 1.55 2.312 3.486 3.885 3.486 1.039 0 1.588-.694 3.262-.694 1.602 0 2.058.694 3.3.694 1.573 0 2.596-2.184 3.537-3.734 1.109-1.949 1.664-3.895 1.664-3.895-.088-.027-2.9-1.143-2.9-5.13 0-3.134 1.856-4.497 1.944-4.57-1.109-1.695-2.827-2.605-4.486-2.605-1.162 0-2.238.694-3.133.694zM14.248 3.427c.827-1.055 1.38-2.505 1.228-3.925-1.191.05-2.644.778-3.501 1.834-.769.933-1.442 2.44-1.262 3.877 1.331.104 2.689-.732 3.535-1.786z" transform="translate(0 1.2) scale(0.94)" />
    </svg>
  );
}

export default function LoginModal({ open, onClose, onLogin }: Props) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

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

  const submitContinue = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError(en ? 'Enter your mobile number or email first' : 'اكتب رقم الموبايل أو الإيميل الأول');
      return;
    }
    setError('');
    const fallbackName = en ? 'Rentiva user' : 'مستخدم رينتيفا';
    const name = trimmed.includes('@') ? trimmed.split('@')[0] || fallbackName : fallbackName;
    onLogin({ name, identifier: trimmed });
    setValue('');
  };

  const demoLogin = (identifier: string) => {
    onLogin({ name: en ? 'Rentiva user' : 'مستخدم رينتيفا', identifier });
  };

  return (
    <div className="login-backdrop" onClick={onClose} role="presentation">
      <div
        className="login-modal"
        role="dialog"
        aria-modal="true"
        aria-label={t('loginTitle')}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="login-close" onClick={onClose} aria-label={t('close')}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <div className="login-logo">Rentiva</div>
        <h2 className="login-title">{t('loginTitle')}</h2>

        <form onSubmit={submitContinue} noValidate>
          <label className="login-field">
            <span className="login-field-label">{t('loginField')}</span>
            <input
              type="text"
              className="login-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoComplete="username"
              aria-label={t('loginField')}
            />
          </label>
          {error && <p className="login-error">{error}</p>}
          <button type="submit" className="login-continue-btn">
            {t('continueBtn')}
          </button>
        </form>

        <div className="login-divider-row" aria-hidden="true">
          <span className="login-divider-line" />
          <span>{en ? 'or' : 'أو'}</span>
          <span className="login-divider-line" />
        </div>

        <div className="login-social-row">
          <button
            type="button"
            className="login-social-btn"
            onClick={() => demoLogin('google')}
            aria-label={t('googleLogin')}
          >
            <GoogleIcon />
          </button>
          <button
            type="button"
            className="login-social-btn login-social-apple"
            onClick={() => demoLogin('apple')}
            aria-label={t('appleLogin')}
          >
            <AppleIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
