import { useState } from 'react';
import { ACTIVITIES, type DemoUser } from '../data/listings';
import { HOST_ZONE_NAMES } from '../data/hosting';
import EmptyState from './EmptyState';

export interface TenantProfile {
  activity: string;
  budgetMin: string;
  budgetMax: string;
  zones: string[];
}

const PROFILE_KEY = 'rentiva-tenant-profile';
const FEASIBILITY_KEY = 'rentiva-feasibility';
const ALL_ZONES = [...HOST_ZONE_NAMES, 'المعادي', 'الرحاب'];

export function profileCompleteness(p: TenantProfile | null): number {
  if (!p) return 0;
  let done = 0;
  if (p.activity) done += 1;
  if (p.budgetMin) done += 1;
  if (p.budgetMax) done += 1;
  if (p.zones.length > 0) done += 1;
  return Math.round((done / 4) * 100);
}

interface Props {
  user: DemoUser | null;
  onLoginClick: () => void;
  onSaved: () => void;
}

function loadTenantProfile(): TenantProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as TenantProfile) : null;
  } catch {
    return null;
  }
}

export default function TenantProfilePage({ user, onLoginClick, onSaved }: Props) {
  const [activity, setActivity] = useState(() => loadTenantProfile()?.activity ?? '');
  const [budgetMin, setBudgetMin] = useState(() => loadTenantProfile()?.budgetMin ?? '');
  const [budgetMax, setBudgetMax] = useState(() => loadTenantProfile()?.budgetMax ?? '');
  const [zones, setZones] = useState<string[]>(() => loadTenantProfile()?.zones ?? []);
  const [savedProfile, setSavedProfile] = useState<TenantProfile | null>(loadTenantProfile);

  const [fromFeasibility] = useState<boolean>(() => {
    try {
      return !!localStorage.getItem(FEASIBILITY_KEY);
    } catch {
      return false;
    }
  });

  if (!user) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">ملفي</h1>
          <div className="favorites-empty">
            <EmptyState kind="home" />
            <h2 className="favorites-h2">سجّل دخولك عشان تكمل ملفك</h2>
            <p className="favorites-muted">الملف المكتمل بيخلي عروضك أقوى عند الملاك.</p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              تسجيل الدخول
            </button>
          </div>
        </div>
      </div>
    );
  }

  const draft: TenantProfile = { activity, budgetMin, budgetMax, zones };
  const completeness = profileCompleteness(savedProfile ?? draft);

  const toggleZone = (zone: string) => {
    setZones((prev) => (prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]));
  };

  const prefillFromFeasibility = () => {
    try {
      const raw = localStorage.getItem(FEASIBILITY_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { income?: string };
      if (parsed.income) setBudgetMax(String(parsed.income));
    } catch {
      /* التخزين المحلي غير متاح */
    }
  };

  const save = () => {
    const profile: TenantProfile = { activity, budgetMin, budgetMax, zones };
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      /* التخزين المحلي غير متاح */
    }
    setSavedProfile(profile);
    onSaved();
  };

  return (
    <div className="favorites-page">
      <div className="verification-container">
        <h1 className="favorites-h1">ملفي</h1>
        <p className="favorites-muted verification-intro">
          أكمل بياناتك عشان نسبة اكتمال ملفك تزيد — الملاك بيشوفوا النسبة دي مع عروضك.
        </p>

        <div className="profile-completeness-card">
          <div className="profile-completeness-head">
            <span>اكتمال الملف</span>
            <strong>{completeness}%</strong>
          </div>
          <div className="checklist-progress-track" role="progressbar" aria-valuenow={completeness} aria-valuemin={0} aria-valuemax={100} aria-label="نسبة اكتمال الملف">
            <div className="checklist-progress-fill" style={{ width: `${completeness}%` }} />
          </div>
          <p className="profile-completeness-note">
            {completeness >= 100 ? 'ملفك مكتمل — شارة «ملف مكتمل» هتظهر للملاك مع عروضك.' : 'كمّل الحقول اللي فاضلة عشان توصّل ملفك لـ100%.'}
          </p>
        </div>

        {fromFeasibility && (
          <button type="button" className="profile-prefill-btn" onClick={prefillFromFeasibility}>
            استخدم دخلك المتوقع من الحاسبة كحد أقصى للميزانية
          </button>
        )}

        <div className="add-listing-form tenant-profile-form">
          <label className="filters-field">
            <span className="filters-field-label">نوع نشاطك</span>
            <select
              className="filters-input"
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              aria-label="نوع النشاط"
            >
              <option value="">اختر النشاط…</option>
              {ACTIVITIES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>

          <div className="filters-price-row">
            <label className="filters-field">
              <span className="filters-field-label">الميزانية من (ج)</span>
              <input
                type="text"
                inputMode="numeric"
                className="filters-input"
                placeholder="5,000"
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value)}
                aria-label="الحد الأدنى للميزانية"
              />
            </label>
            <label className="filters-field">
              <span className="filters-field-label">الميزانية إلى (ج)</span>
              <input
                type="text"
                inputMode="numeric"
                className="filters-input"
                placeholder="20,000"
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                aria-label="الحد الأقصى للميزانية"
              />
            </label>
          </div>

          <fieldset className="add-specs-fieldset">
            <legend className="filters-field-label">المناطق المفضلة</legend>
            <div className="add-specs-row">
              {ALL_ZONES.map((zone) => {
                const active = zones.includes(zone);
                return (
                  <label key={zone} className={`add-spec-chip ${active ? 'is-active' : ''}`}>
                    <input type="checkbox" checked={active} onChange={() => toggleZone(zone)} aria-label={zone} />
                    <span>{zone}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <button type="button" className="login-continue-btn" onClick={save}>
            حفظ الملف
          </button>
          {savedProfile && <p className="profile-saved-note">اتحفظ ملفك — النسبة المعروضة للملاك: {completeness}%</p>}
        </div>
      </div>
    </div>
  );
}
