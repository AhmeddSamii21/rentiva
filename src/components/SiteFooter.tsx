interface Props {
  onDemoAction: (message: string) => void;
  onOpenDashboard: () => void;
  onOpenHost: () => void;
  onOpenInfoLink: (label: string) => void;
}

const COLUMNS: { heading: string; links: string[] }[] = [
  { heading: 'الدعم', links: ['مركز المساعدة', 'الإلغاء والاسترداد', 'الإبلاغ عن مشكلة'] },
  { heading: 'الملاك', links: ['اعرض مكانك', 'موارد الملاك', 'لوحة المالك'] },
  { heading: 'رينتيفا', links: ['من نحن', 'الوظائف', 'الأخبار'] },
];

export default function SiteFooter({ onOpenDashboard, onOpenHost, onOpenInfoLink }: Props) {
  const year = 2026;
  return (
    <footer className="site-footer-new">
      <div className="footer-inner">
        <div className="footer-columns">
          {COLUMNS.map((col) => (
            <div key={col.heading} className="footer-column">
              <h3 className="footer-heading">{col.heading}</h3>
              {col.links.map((link) => (
                <button
                  key={link}
                  type="button"
                  className="footer-link"
                  onClick={() => {
                    if (link === 'لوحة المالك' || link === 'موارد الملاك') onOpenDashboard();
                    else if (link === 'اعرض مكانك') onOpenHost();
                    else onOpenInfoLink(link);
                  }}
                >
                  {link}
                </button>
              ))}
            </div>
          ))}
        </div>

        <p className="footer-demo-line">
          رينتيفا — بيانات تجريبية للعرض فقط، وليست بيانات حقيقية ولا يُعتد بها في أي تعاقد.
        </p>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {year} رينتيفا <span aria-hidden="true">·</span>{' '}
            <button type="button" className="footer-inline-link" onClick={() => onOpenInfoLink('الخصوصية')}>
              الخصوصية
            </button>{' '}
            <span aria-hidden="true">·</span>{' '}
            <button type="button" className="footer-inline-link" onClick={() => onOpenInfoLink('الشروط')}>
              الشروط
            </button>
          </p>
          <p className="footer-locale">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c2.7 2.5 4 5.6 4 9s-1.3 6.5-4 9c-2.7-2.5-4-5.6-4-9s1.3-6.5 4-9Z" />
            </svg>
            <span>العربية (مصر)</span>
            <strong>ج.م</strong>
          </p>
        </div>
      </div>
    </footer>
  );
}
