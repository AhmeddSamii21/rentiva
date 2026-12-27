import { useState, type FormEvent } from 'react';
import { ACTIVITIES, type ListingType } from '../data/listings';
import { resizePhoto } from '../data/photos';
import { HOST_ZONE_NAMES } from '../data/hosting';

export interface NewListingInput {
  type: ListingType;
  activity: string;
  photos: string[];
  title: string;
  areaText: string;
  city: string;
  sizeM2: number;
  monthlyRent: number;
  depositMonths: number;
  commission: number;
  specs: string[];
  description: string;
}

const SPEC_OPTIONS = ['أوت دور', 'رولر شاتر', 'دخول 24 ساعة', 'كاميرات', 'تشطيب كامل'];

interface Props {
  onSubmitListing: (input: NewListingInput) => void;
  onCancel: () => void;
}

export default function AddListingPage({ onSubmitListing, onCancel }: Props) {
  const [type, setType] = useState<ListingType>('shop');
  const [activity, setActivity] = useState<string>(ACTIVITIES[0]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [city, setCity] = useState(HOST_ZONE_NAMES[0]);
  const [areaText, setAreaText] = useState('');
  const [sizeRaw, setSizeRaw] = useState('');
  const [rentRaw, setRentRaw] = useState('');
  const [depositRaw, setDepositRaw] = useState('2');
  const [commissionRaw, setCommissionRaw] = useState('');
  const [specs, setSpecs] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const toggleSpec = (spec: string) => {
    setSpecs((prev) => (prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]));
  };

  const addPhotos = async (files: FileList | null) => {
    if (!files) return;
    try {
      const picked = Array.from(files).slice(0, 3 - photos.length);
      const resized = await Promise.all(picked.map((file) => resizePhoto(file)));
      setPhotos((prev) => [...prev, ...resized].slice(0, 3));
      setError('');
    } catch {
      setError('الصورة دي مش راضية تتقرا، جرّب صورة JPG أو PNG');
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const sizeM2 = Number(sizeRaw.replace(/,/g, '').trim());
    const monthlyRent = Number(rentRaw.replace(/,/g, '').trim());
    const depositMonths = Number(depositRaw.trim()) || 0;
    const commission = Number(commissionRaw.replace(/,/g, '').trim()) || 0;

    if (!title.trim()) {
      setError('اكتب عنوان الإعلان الأول');
      return;
    }
    if (!Number.isFinite(sizeM2) || sizeM2 <= 0) {
      setError('اكتب مساحة المكان بالأمتار المربعة');
      return;
    }
    if (!Number.isFinite(monthlyRent) || monthlyRent <= 0) {
      setError('اكتب الإيجار الشهري');
      return;
    }
    setError('');

    onSubmitListing({
      type,
      activity: type === 'garage' ? 'جراج عربية' : activity,
      photos,
      title: title.trim(),
      areaText: areaText.trim() || city,
      city,
      sizeM2: Math.round(sizeM2),
      monthlyRent: Math.round(monthlyRent),
      depositMonths: Math.max(0, Math.round(depositMonths)),
      commission: Math.round(commission),
      specs,
      description: description.trim(),
    });
  };

  return (
    <div className="add-listing-page">
      <div className="add-listing-container">
        <h1 className="add-listing-h1">أضف مكانك</h1>
        <p className="add-listing-sub">املأ بيانات المكان وهننشر إعلانك على طول في الرئيسية ونتائج البحث.</p>

        <form className="add-listing-form" onSubmit={submit} noValidate>
          <div className="host-type-toggle add-listing-type" role="group" aria-label="نوع المكان">
            <button
              type="button"
              className={`host-type-btn ${type === 'shop' ? 'is-active' : ''}`}
              onClick={() => setType('shop')}
              aria-pressed={type === 'shop'}
            >
              محل
            </button>
            <button
              type="button"
              className={`host-type-btn ${type === 'garage' ? 'is-active' : ''}`}
              onClick={() => setType('garage')}
              aria-pressed={type === 'garage'}
            >
              جراج
            </button>
          </div>

          {type === 'shop' && (
            <label className="filters-field">
              <span className="filters-field-label">النشاط المناسب للمحل</span>
              <select className="filters-input" value={activity} onChange={(e) => setActivity(e.target.value)}>
                {ACTIVITIES.filter((a) => a !== 'جراج عربية').map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="filters-field">
            <span className="filters-field-label">صور المكان (لحد 3)</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={photos.length >= 3}
              onChange={(e) => {
                void addPhotos(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
          {photos.length > 0 && (
            <div className="add-photos-row">
              {photos.map((src, i) => (
                <button key={i} type="button" onClick={() => setPhotos((prev) => prev.filter((_, j) => j !== i))} aria-label="احذف الصورة">
                  <img src={src} alt="" />
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          )}

          <label className="filters-field">
            <span className="filters-field-label">عنوان الإعلان</span>
            <input
              type="text"
              className="filters-input"
              placeholder="مثال: محل بواجهة زجاج في شارع رئيسي"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="عنوان الإعلان"
            />
          </label>

          <div className="filters-price-row">
            <label className="filters-field">
              <span className="filters-field-label">المدينة / المنطقة</span>
              <select
                className="filters-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="المدينة أو المنطقة"
              >
                {HOST_ZONE_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="filters-field">
              <span className="filters-field-label">الحي أو الشارع</span>
              <input
                type="text"
                className="filters-input"
                placeholder="مثال: الحي الأول"
                value={areaText}
                onChange={(e) => setAreaText(e.target.value)}
                aria-label="الحي أو الشارع"
              />
            </label>
          </div>

          <div className="add-listing-grid-3">
            <label className="filters-field">
              <span className="filters-field-label">المساحة (م²)</span>
              <input
                type="text"
                inputMode="numeric"
                className="filters-input"
                placeholder="80"
                value={sizeRaw}
                onChange={(e) => setSizeRaw(e.target.value)}
                aria-label="المساحة بالمتر المربع"
              />
            </label>
            <label className="filters-field">
              <span className="filters-field-label">الإيجار الشهري (ج)</span>
              <input
                type="text"
                inputMode="numeric"
                className="filters-input"
                placeholder="12,000"
                value={rentRaw}
                onChange={(e) => setRentRaw(e.target.value)}
                aria-label="الإيجار الشهري بالجنيه"
              />
            </label>
            <label className="filters-field">
              <span className="filters-field-label">شهور التأمين</span>
              <input
                type="text"
                inputMode="numeric"
                className="filters-input"
                value={depositRaw}
                onChange={(e) => setDepositRaw(e.target.value)}
                aria-label="عدد شهور التأمين"
              />
            </label>
          </div>

          <label className="filters-field">
            <span className="filters-field-label">العمولة (جنيه)</span>
            <input
              type="text"
              inputMode="numeric"
              className="filters-input"
              placeholder="اختياري — مثال: 6,000"
              value={commissionRaw}
              onChange={(e) => setCommissionRaw(e.target.value)}
              aria-label="العمولة بالجنيه"
            />
          </label>

          <fieldset className="add-specs-fieldset">
            <legend className="filters-field-label">مواصفات المكان</legend>
            <div className="add-specs-row">
              {SPEC_OPTIONS.map((spec) => {
                const active = specs.includes(spec);
                return (
                  <label key={spec} className={`add-spec-chip ${active ? 'is-active' : ''}`}>
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => toggleSpec(spec)}
                      aria-label={spec}
                    />
                    <span>{spec}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label className="filters-field">
            <span className="filters-field-label">وصف المكان (اختياري)</span>
            <textarea
              className="offer-textarea"
              rows={4}
              placeholder="اكتب تفاصيل تساعد المستأجر يفهم مكانك…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-label="وصف المكان"
            />
          </label>

          {error && <p className="login-error">{error}</p>}

          <div className="add-listing-actions">
            <button type="button" className="add-listing-cancel" onClick={onCancel}>
              إلغاء
            </button>
            <button type="submit" className="add-listing-submit">
              انشر الإعلان
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
