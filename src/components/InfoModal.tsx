import { useEffect } from 'react';
import { useLang } from '../data/i18n';

export interface InfoTopic {
  title: string;
  lines: string[];
}

interface Props {
  topic: InfoTopic | null;
  onClose: () => void;
}

export default function InfoModal({ topic, onClose }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  useEffect(() => {
    if (!topic) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [topic, onClose]);

  if (!topic) return null;

  return (
    <div className="login-backdrop" onClick={onClose} role="presentation">
      <div
        className="login-modal info-modal"
        role="dialog"
        aria-modal="true"
        aria-label={topic.title}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="login-close" onClick={onClose} aria-label={en ? 'Close' : 'إغلاق'}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <h2 className="info-modal-title">{topic.title}</h2>
        <div className="info-modal-lines">
          {topic.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <p className="info-modal-demo">{en ? 'Demo page inside Rentiva — illustrative data only.' : 'صفحة تجريبية للعرض داخل رينتيفا — بيانات توضيحية فقط.'}</p>
      </div>
    </div>
  );
}
