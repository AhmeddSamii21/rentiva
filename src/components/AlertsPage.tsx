import type { DemoUser } from '../data/listings';
import { filterSummary, type SavedAlert } from '../data/searchFilters';
import EmptyState from './EmptyState';

interface Props {
  user: DemoUser | null;
  alerts: SavedAlert[];
  onToggleAlert: (id: string) => void;
  onDeleteAlert: (id: string) => void;
  onLoginClick: () => void;
  onSearch: () => void;
}

export default function AlertsPage({ user, alerts, onToggleAlert, onDeleteAlert, onLoginClick, onSearch }: Props) {
  return (
    <div className="favorites-page">
      <div className="favorites-container">
        <h1 className="favorites-h1">تنبيهاتي</h1>

        {!user ? (
          <div className="favorites-empty">
            <EmptyState kind="bell" />
            <h2 className="favorites-h2">سجّل دخولك عشان تشوف تنبيهاتك</h2>
            <p className="favorites-muted">
              احفظ بحثك كتنبيه وهنبعتلك لما ينزل مكان مطابق أو سعر يقل.
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              تسجيل الدخول
            </button>
          </div>
        ) : alerts.length === 0 ? (
          <div className="favorites-empty">
            <EmptyState kind="bell" />
            <h2 className="favorites-h2">لسه ما عندكش تنبيهات</h2>
            <p className="favorites-muted">
              ابحث عن مكان واحفظ البحث ده كتنبيه، وهنبعتلك لما ينزل مكان مطابق أو سعر يقل.
            </p>
            <button type="button" className="favorites-primary-btn" onClick={onSearch}>
              ابحث عن مكان
            </button>
          </div>
        ) : (
          <>
            <p className="alerts-demo-note">هنبعتلك لما ينزل مكان مطابق أو سعر يقل</p>
            <div className="alerts-list">
              {alerts.map((alert) => (
                <div key={alert.id} className={`alert-card ${alert.active ? '' : 'is-off'}`}>
                  <div className="alert-info">
                    <p className="alert-summary">{filterSummary(alert)}</p>
                    <p className="alert-state">{alert.active ? 'التنبيه شغال' : 'التنبيه متوقف مؤقتاً'}</p>
                  </div>
                  <div className="alert-actions">
                    <button
                      type="button"
                      className={`alert-toggle ${alert.active ? 'is-on' : ''}`}
                      onClick={() => onToggleAlert(alert.id)}
                      aria-pressed={alert.active}
                      aria-label={alert.active ? 'إيقاف التنبيه' : 'تشغيل التنبيه'}
                    >
                      <span className="alert-toggle-thumb" />
                    </button>
                    <button type="button" className="alert-delete" onClick={() => onDeleteAlert(alert.id)}>
                      حذف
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
