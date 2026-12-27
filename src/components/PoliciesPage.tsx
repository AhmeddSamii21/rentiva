import { useState } from 'react';
import { useLang } from '../data/i18n';

export type PolicyKey = 'cancellation' | 'disputes' | 'terms' | 'privacy';

const POLICIES: { key: PolicyKey; title: { ar: string; en: string }; body: { ar: string[]; en: string[] } }[] = [
  {
    key: 'cancellation',
    title: { ar: 'سياسة الإلغاء', en: 'Cancellation Policy' },
    body: {
      ar: [
        'يمكن إلغاء طلب معاينة في أي وقت قبل موعده المحدد دون أي رسوم داخل المنصة.',
        'في حالة التعاقد، يُلغى العقد بالاتفاق الكتابي بين الطرفين أو بإخطار قبل شهرين على الأقل من موعد الإخلاء، ويُحرر محضر استلام عند التسليم.',
        'يُسترد مبلغ التأمين كاملاً بعد خصم أي مستحقات موضحة في العقد، مثل الإيجار المتأخر أو التلفيات التي تتجاوز الاستخدام الطبيعي.',
        'المدفوعات التجريبية داخل هذه النسخة لا يترتب عليها أي التزام مالي حقيقي.',
      ],
      en: [
        'A viewing request can be cancelled any time before its scheduled time at no cost on the platform.',
        'Contracts may be terminated by written mutual agreement or by notice at least two months before vacating, with a handover record drawn up on delivery.',
        'The deposit is fully refundable after deducting any amounts due under the contract, such as overdue rent or damage beyond normal wear and tear.',
        'Demo payments in this version create no real financial obligation.',
      ],
    },
  },
  {
    key: 'disputes',
    title: { ar: 'تسوية النزاعات', en: 'Dispute Resolution' },
    body: {
      ar: [
        'نشجع الطرفين دائماً على حل أي خلاف ودياً عبر محادثات رينتيفا أولاً، مع الاحتفاظ بسجل المحادثة داخل المنصة.',
        'إذا تعذر الحل الودي، يمكن تصعيد النزاع لفريق رينتيفا عبر «بلّغ عن الإعلان» أو تذكرة دعم، وسنراجع المستندات المتاحة داخل المنصة ونقترح تسوية عادلة.',
        'قرارات المنصة في النسخة التجريبية استرشادية ولا تحل محل اللجوء للجهات القانونية المختصة عند الحاجة.',
      ],
      en: [
        'We always encourage both sides to resolve any disagreement amicably through Rentiva chats first, keeping the conversation record in-platform.',
        'If that fails, escalate via “Report this listing” or a support ticket and we will review the in-platform evidence and propose a fair settlement.',
        'Decisions in this demo version are guidance only and do not replace recourse to the competent legal authorities when needed.',
      ],
    },
  },
  {
    key: 'terms',
    title: { ar: 'الشروط والأحكام', en: 'Terms & Conditions' },
    body: {
      ar: [
        'باستخدامك رينتيفا فأنت توافق على أن هذه النسخة تجريبية وأن جميع البيانات المعروضة توضيحية وغير ملزمة.',
        'العقود النماذج المعروضة استرشادية وليست عقوداً قانونية، ويجب مراجعة أي تعاقد حقيقي مع مختص قانوني.',
        'ممنوع طلب أو تحويل أي مبالغ خارج المنصة، وممنوع مشاركة أرقام الهواتف داخل المحادثات.',
        'يحق للمنصة إزالة أي إعلان مخالف أو إيقاف أي حساب يسيء الاستخدام.',
      ],
      en: [
        'By using Rentiva you agree this is a demo version and all displayed data is illustrative and non-binding.',
        'Sample contracts are guidance only and are not legal contracts; any real agreement should be reviewed by a legal professional.',
        'Transferring money outside the platform and sharing phone numbers in chats are prohibited.',
        'The platform may remove any violating listing or suspend any abusive account.',
      ],
    },
  },
  {
    key: 'privacy',
    title: { ar: 'سياسة الخصوصية', en: 'Privacy Policy' },
    body: {
      ar: [
        'في هذه النسخة التجريبية تُحفظ بياناتك على جهازك فقط (التخزين المحلي) ولا تُرسل لأي خادم.',
        'الرقم القومي عند التوثيق لا يُحفظ كاملاً أبداً — نحتفظ بآخر 4 أرقام فقط للعرض.',
        'رقم هاتفك لا يظهر أبداً للطرف الآخر، وكل التواصل يتم داخل المنصة.',
        'صور الإيصالات والبطاقات في النسخة التجريبية يُحفظ اسم الملف فقط دون أي محتوى.',
      ],
      en: [
        'In this demo version your data is stored only on your device (local storage) and never sent to a server.',
        'Your national ID is never stored in full during verification — only the last 4 digits are kept for display.',
        'Your phone number is never shown to the other side; all communication stays in-platform.',
        'Receipt and ID images in the demo keep only the file name, never any content.',
      ],
    },
  },
];

interface Props {
  initialPolicy?: PolicyKey;
}

export default function PoliciesPage({ initialPolicy }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [active, setActive] = useState<PolicyKey>(initialPolicy ?? 'cancellation');
  const policy = POLICIES.find((p) => p.key === active) ?? POLICIES[0];

  return (
    <div className="favorites-page">
      <div className="policies-container">
        <h1 className="favorites-h1">{en ? 'Policies' : 'السياسات والأحكام'}</h1>
        <p className="favorites-muted policies-intro">
          {en
            ? 'These policies are demo texts for display inside Rentiva and imply no real legal obligations.'
            : 'هذه السياسات نصوص تجريبية للعرض داخل رينتيفا ولا يترتب عليها أي التزامات قانونية حقيقية.'}
        </p>

        <div className="filter-chips-row policies-tabs" role="tablist" aria-label={en ? 'Policies' : 'السياسات'}>
          {POLICIES.map((p) => (
            <button
              key={p.key}
              type="button"
              role="tab"
              aria-selected={active === p.key}
              className={`filter-chip ${active === p.key ? 'is-active' : ''}`}
              onClick={() => setActive(p.key)}
            >
              {en ? p.title.en : p.title.ar}
            </button>
          ))}
        </div>

        <article className="policy-card">
          <h2 className="policy-title">{en ? policy.title.en : policy.title.ar}</h2>
          {(en ? policy.body.en : policy.body.ar).map((paragraph) => (
            <p key={paragraph} className="policy-paragraph">
              {paragraph}
            </p>
          ))}
          <p className="policy-demo-note">
            {en ? 'Demo text — illustrative only.' : 'نص تجريبي — للتوضيح فقط وليس مستنداً قانونياً.'}
          </p>
        </article>
      </div>
    </div>
  );
}
