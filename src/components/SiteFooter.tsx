import { useLang } from '../data/i18n';

interface Props {
  onOpenDashboard: () => void;
  onOpenHost: () => void;
  onOpenInfoLink: (label: string) => void;
  onOpenLanding: () => void;
  onOpenHelp: () => void;
  onOpenPolicies: (topic: string) => void;
  canInstall: boolean;
  onInstallApp: () => void;
}

const COLUMNS: { headingKey: string; heading: string; links: string[] }[] = [
  { headingKey: 'footerSupport', heading: 'الدعم', links: ['مركز المساعدة', 'الإلغاء والاسترداد', 'الإبلاغ عن مشكلة'] },
  { headingKey: 'footerOwners', heading: 'الملاك', links: ['اعرض مكانك', 'موارد الملاك', 'لوحة المالك'] },
  { headingKey: 'footerCompany', heading: 'رينتيفا', links: ['من نحن', 'الوظائف', 'الأخبار'] },
];

const LINK_KEYS: Record<string, string> = {
  'مركز المساعدة': 'footerHelp',
  'الإلغاء والاسترداد': 'footerCancel',
  'الإبلاغ عن مشكلة': 'footerReportIssue',
  'اعرض مكانك': 'footerListPlace',
  'موارد الملاك': 'footerOwnerResources',
  'لوحة المالك': 'footerDashboard',
  'من نحن': 'footerAbout',
  'الوظائف': 'footerJobs',
  'الأخبار': 'footerNews',
};

export default function SiteFooter({
  onOpenDashboard,
  onOpenHost,
  onOpenInfoLink,
  onOpenLanding,
  onOpenHelp,
  onOpenPolicies,
  canInstall,
  onInstallApp,
}: Props) {
  const { t, lang } = useLang();
  const year = 2026;

  const handleLink = (link: string) => {
    if (link === 'لوحة المالك' || link === 'موارد الملاك') onOpenDashboard();
    else if (link === 'اعرض مكانك') onOpenHost();
    else if (link === 'مركز المساعدة') onOpenHelp();
    else if (link === 'من نحن') onOpenLanding();
    else if (link === 'الإلغاء والاسترداد') onOpenPolicies('cancellation');
    else onOpenInfoLink(link);
  };

  return (
    <footer className="site-footer-new">
      <div className="footer-inner">
        <div className="footer-columns">
          {COLUMNS.map((col) => (
            <div key={col.heading} className="footer-column">
              <h3 className="footer-heading">{t(col.headingKey)}</h3>
              {col.links.map((link) => (
                <button
                  key={link}
                  type="button"
                  className="footer-link"
                  onClick={() => handleLink(link)}
                >
                  {t(LINK_KEYS[link] ?? link)}
                </button>
              ))}
              {col.heading === 'رينتيفا' && canInstall && (
                <button type="button" className="footer-link" onClick={onInstallApp}>
                  {t('installApp')}
                </button>
              )}
            </div>
          ))}
        </div>

        <p className="footer-demo-line">{t('demoFooter')}</p>
        <p className="footer-photos-line">{lang === 'en' ? 'Demo photos from Unsplash' : 'صور تجريبية من Unsplash'}</p>

        <div className="footer-bottom">
          <p className="footer-copyright">
            {`© ${year} Rentiva`} <span aria-hidden="true">·</span>{' '}
            <button type="button" className="footer-inline-link" onClick={() => onOpenPolicies('privacy')}>
              {t('footerPrivacy')}
            </button>{' '}
            <span aria-hidden="true">·</span>{' '}
            <button type="button" className="footer-inline-link" onClick={() => onOpenPolicies('terms')}>
              {t('footerTerms')}
            </button>
          </p>
          <p className="footer-locale">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c2.7 2.5 4 5.6 4 9s-1.3 6.5-4 9c-2.7-2.5-4-5.6-4-9s1.3-6.5 4-9Z" />
            </svg>
            <span>{t('arabicEgypt')}</span>
            <strong>{lang === 'en' ? 'EGP' : 'ج.م'}</strong>
          </p>
        </div>
      </div>
    </footer>
  );
}
