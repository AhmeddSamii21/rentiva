import type { DemoUser } from '../data/listings';
import { filterSummary, type SavedAlert } from '../data/searchFilters';
import EmptyState from './EmptyState';
import { useLang } from '../data/i18n';

interface Props {
  user: DemoUser | null;
  alerts: SavedAlert[];
  onToggleAlert: (id: string) => void;
  onDeleteAlert: (id: string) => void;
  onLoginClick: () => void;
  onSearch: () => void;
}

export default function AlertsPage({ user, alerts, onToggleAlert, onDeleteAlert, onLoginClick, onSearch }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  return (
    <div className="favorites-page">
      <div className="favorites-container">
        <h1 className="favorites-h1">{en ? 'My alerts' : 'تنبيهاتي'}</h1>

        {!user ? (
          <div className="favorites-empty">
            <EmptyState kind="bell" />
            <h2 className="favorites-h2">{en ? 'Log in to see your alerts' : 'سجّل دخولك عشان تشوف تنبيهاتك'}</h2>
            <p className="favorites-muted">
              {en
                ? 'Save your search as an alert and we will let you know when a matching place appears or a price drops.'
                : 'احفظ بحثك كتنبيه وهنبعتلك لما ينزل مكان مطابق أو سعر يقل.'}
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              {en ? 'Log in' : 'تسجيل الدخول'}
            </button>
          </div>
        ) : alerts.length === 0 ? (
          <div className="favorites-empty">
            <EmptyState kind="bell" />
            <h2 className="favorites-h2">{en ? 'No alerts yet' : 'لسه ما عندكش تنبيهات'}</h2>
            <p className="favorites-muted">
              {en
                ? 'Search for a place and save the search as an alert, and we will let you know when a matching place appears or a price drops.'
                : 'ابحث عن مكان واحفظ البحث ده كتنبيه، وهنبعتلك لما ينزل مكان مطابق أو سعر يقل.'}
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onSearch}>
              {en ? 'Search for a place' : 'ابحث عن مكان'}
            </button>
          </div>
        ) : (
          <>
            <p className="alerts-demo-note">{en ? 'We will let you know when a matching place appears or a price drops' : 'هنبعتلك لما ينزل مكان مطابق أو سعر يقل'}</p>
            <div className="alerts-list">
              {alerts.map((alert) => (
                <div key={alert.id} className={`alert-card ${alert.active ? '' : 'is-off'}`}>
                  <div className="alert-info">
                    <p className="alert-summary">{filterSummary(alert, lang)}</p>
                    <p className="alert-state">{alert.active ? (en ? 'Alert is on' : 'التنبيه شغال') : en ? 'Alert is paused' : 'التنبيه متوقف مؤقتاً'}</p>
                  </div>
                  <div className="alert-actions">
                    <button
                      type="button"
                      className={`alert-toggle ${alert.active ? 'is-on' : ''}`}
                      onClick={() => onToggleAlert(alert.id)}
                      aria-pressed={alert.active}
                      aria-label={alert.active ? (en ? 'Pause alert' : 'إيقاف التنبيه') : en ? 'Resume alert' : 'تشغيل التنبيه'}
                    >
                      <span className="alert-toggle-thumb" />
                    </button>
                    <button type="button" className="alert-delete" onClick={() => onDeleteAlert(alert.id)}>
                      {en ? 'Delete' : 'حذف'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
