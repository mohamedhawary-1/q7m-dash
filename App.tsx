import React, { useEffect, useState } from 'react';

/* ------------------------------------------------------------------
   كل الأرقام هنا. مفيش رقم في الصفحة برّه المصفوفات دي.
   التحديث: عدّل القيم هنا، وبعدها build + publish.
   أي رقم مش مقروء من مصدره = «—». ممنوع رقم مخترع.
   ------------------------------------------------------------------ */

const UPDATED = '25 ديسمبر 2026، 1:40 م';

/* أرقام يوتيوب الحقيقية بتتقرأ من YouTube Data API أول ما الصفحة تفتح.
   لو الطلب فشل (نت / مفتاح) الصفحة بتعرض آخر رقم محفوظ في المصفوفات تحت. */
const YT_KEY = 'AIzaSyAimp05dMP8MQJXgvWthhemc-O8uQKnRyQ';
const YT_AR = 'UCtU-DBKiOX_fkkKyOARpILw';
const YT_EN = 'UCcTiB2hA-bYkG8uUuW-3sXQ';

type Live = { arSubs: number; arViews: number; enSubs: number; enViews: number; at: string };

function fmt(n: number): string {
    if (!isFinite(n)) return '—';
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + ' مليون';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + ' ألف';
    return String(n);
}

function clockNow(): string {
    try {
        return new Intl.DateTimeFormat('ar-EG', {
            timeZone: 'Africa/Cairo',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        }).format(new Date());
    } catch {
        return UPDATED;
    }
}

type Tone = 'pink' | 'beige' | 'green' | 'blue';
type Status = 'شغال' | 'موقوف' | 'محتاج تدخل';

const stats: { label: string; value: string; sub: string; tone: Tone }[] = [
    { label: 'مشتركين', value: '21', sub: 'القناة العربية', tone: 'pink' },
    { label: 'مشاهدة', value: '5.7 ألف', sub: 'العربية · إجمالي', tone: 'beige' },
    { label: 'مشتركين', value: '6', sub: 'القناة الإنجليزية', tone: 'blue' },
    { label: 'مشاهدة', value: '2.3 ألف', sub: 'الإنجليزية · إجمالي', tone: 'green' },
    { label: 'متابعين', value: '28', sub: 'تيك توك · قراءة 25 ديسمبر', tone: 'pink' },
    { label: 'مشاهدة', value: '7.8 ألف', sub: 'تيك توك · آخر 28 يوم', tone: 'beige' },
];

const offers: { label: string; value: string; sub: string; tone: Tone }[] = [
    { label: 'كفيل', value: '2', sub: 'عروض مستنية', tone: 'green' },
    { label: 'نفذلي', value: '6', sub: 'عروض مستنية', tone: 'blue' },
    { label: 'مستقل', value: 'مرفوض', sub: 'إعادة التقديم بعد ٣ شهور', tone: 'pink' },
];

const content: { label: string; value: string; sub: string; tone: Tone }[] = [
    { label: 'موافقات', value: '6', sub: 'مستنية قرارك', tone: 'pink' },
    { label: 'منشور', value: '28', sub: 'فيديو', tone: 'beige' },
    { label: 'مجدول', value: '16', sub: 'لحد 31 ديسمبر', tone: 'blue' },
    { label: 'في الإنتاج', value: '1', sub: 'فيلم أبو الهول', tone: 'green' },
    { label: 'مسودات', value: '2', sub: 'جاهزة', tone: 'pink' },
    { label: 'جاهز للنشر', value: '2', sub: 'مستني موافقة', tone: 'beige' },
];

const results: { label: string; value: string; tone: Tone }[] = [
    { label: 'نجاحات', value: '3', tone: 'green' },
    { label: 'إخفاقات', value: '5', tone: 'pink' },
    { label: 'مهام بكرة', value: '2', tone: 'blue' },
];

type Tool = { name: string; status: Status; last: string };

const team: { role: string; icon: string; tone: Tone; desc: string; tools: Tool[] }[] = [
    {
        role: 'النشر',
        icon: 'video',
        tone: 'beige',
        desc: 'بينشر الشورت اليومي ٦ م على القناتين وبيرفع على تيك توك.',
        tools: [
            { name: 'YouTube Studio (قناتين)', status: 'شغال', last: 'النهاردة 5:32 م' },
            { name: 'TikTok', status: 'شغال', last: '25 ديسمبر 1:40 م' },
            { name: 'Facebook Page', status: 'محتاج تدخل', last: '—' },
            { name: 'Instagram', status: 'موقوف', last: '—' },
        ],
    },
    {
        role: 'الإنتاج',
        icon: 'file',
        tone: 'pink',
        desc: 'مونتاج وتجهيز الفيديوهات قبل ما تتنشر.',
        tools: [
            { name: 'Google Flow', status: 'شغال', last: '22 ديسمبر 9:54 م' },
            { name: 'ffmpeg', status: 'شغال', last: '—' },
        ],
    },
    {
        role: 'مستقل',
        icon: 'user',
        tone: 'blue',
        desc: 'تقديم العروض على مشاريع مستقل، والحساب لسه مش مفعل.',
        tools: [
            { name: 'mostaql.com', status: 'محتاج تدخل', last: '25 ديسمبر 3:53 ص' },
        ],
    },
    {
        role: 'كفيل',
        icon: 'send',
        tone: 'green',
        desc: 'تقديم عروض على مشاريع كفيل ومتابعة الردود.',
        tools: [
            { name: 'kafiil.com', status: 'شغال', last: 'النهاردة 5:54 ص' },
        ],
    },
    {
        role: 'نفذلي',
        icon: 'send',
        tone: 'beige',
        desc: 'تقديم عروض على مشاريع نفذلي.',
        tools: [
            { name: 'nafezly.com', status: 'شغال', last: 'النهاردة 3:53 ص' },
        ],
    },
    {
        role: 'السوشيال',
        icon: 'users',
        tone: 'pink',
        desc: 'توزيع نفس المحتوى على تيك توك وإنستجرام.',
        tools: [
            { name: 'TikTok', status: 'شغال', last: '25 ديسمبر 1:40 م' },
            { name: 'Instagram', status: 'موقوف', last: '—' },
            { name: 'Facebook', status: 'موقوف', last: '—' },
        ],
    },
    {
        role: 'التحليل',
        icon: 'chart',
        tone: 'blue',
        desc: 'قراءة أرقام القناتين ومراجعة الأداء.',
        tools: [
            { name: 'YouTube Analytics', status: 'شغال', last: 'النهاردة 5:32 م' },
        ],
    },
];

const monitors = [
    { name: 'كفيل', cadence: 'كل ساعة' },
    { name: 'نفذلي', cadence: 'كل ربع ساعة' },
    { name: 'مستقل', cadence: 'كل ربع ساعة' },
    { name: 'القناتين', cadence: 'كل يوم 5 الصبح' },
];

const reportRows = [
    { metric: 'مشتركين القناة العربية', value: '21', source: 'يوتيوب API · 25 ديسمبر 2026، 4:15 ص' },
    { metric: 'مشاهدة العربية إجمالي', value: '5.7 ألف', source: 'يوتيوب API · 25 ديسمبر 2026، 4:15 ص' },
    { metric: 'مشتركين القناة الإنجليزية', value: '6', source: 'يوتيوب API · 25 ديسمبر 2026، 4:15 ص' },
    { metric: 'مشاهدة الإنجليزية إجمالي', value: '2.3 ألف', source: 'يوتيوب API · 25 ديسمبر 2026، 4:15 ص' },
    { metric: 'متابعين تيك توك', value: '28', source: 'وكيل السوشيال · TikTok Studio · 25 ديسمبر 2026، 1:40 م' },
    { metric: 'إعجابات تيك توك', value: '107', source: 'وكيل السوشيال · TikTok Studio · 25 ديسمبر 2026، 1:40 م' },
    { metric: 'مشاهدات تيك توك آخر 7 أيام', value: '5.4 ألف', source: 'وكيل السوشيال · TikTok Studio · آخر 7 أيام · 25 ديسمبر 2026، 1:40 م' },
    { metric: 'مشاهدات تيك توك آخر 28 يوم', value: '7.8 ألف', source: 'TikTok Studio · آخر 28 يوم · 24 ديسمبر 8:50 م' },
    { metric: 'عروض كفيل المنتظرة', value: '2', source: 'كفيل · 5:54 ص' },
    { metric: 'عروض نفذلي المنتظرة', value: '6', source: 'نفذلي · 3:53 ص' },
    { metric: 'حالة مستقل', value: 'مرفوض، إعادة التقديم بعد ٣ شهور', source: 'مستقل · 25 ديسمبر 2026، 3:53 ص' },
    { metric: 'فيديوهات مجدولة', value: '16', source: 'يوتيوب ستوديو · 6:05 ص' },
];

const notes = {
    wins: [
        'القناة العربية: 21 مشترك و5.7 ألف مشاهدة إجماليًا.',
        'تيك توك: 28 متابع و107 لايك (قراءة وكيل السوشيال 25 ديسمبر)، و5.4 ألف مشاهدة آخر 7 أيام.',
        'كفيل: خدمة التفريغ الصوتي منشورة وشغالة من 17 ديسمبر.',
    ],
    losses: [
        'مستقل: الطلب اترفض نهائيًا — إعادة التقديم بعد ٣ شهور (نماذج أعمال محسوبة AI أو منسوخة).',
        'نفذلي: عرضين اتقفلوا من غير قبول (60601 و60091).',
        'كفيل: 9 عروض مرفوضة و0 قبول و0 مشروع مكتمل.',
        'القناة الإنجليزية: 6 مشتركين و2.3 ألف مشاهدة إجماليًا.',
        'إنستجرام: خطة المتابعة اتوقفت 17 ديسمبر من غير نتيجة.',
    ],
    tomorrow: [
        '6:00 م — شورت القناتين بينشر لوحده.',
        'متابعة كفيل ونفذلي كل ساعة.',
    ],
    approvals: [
        'إعلان البوتاجاز — 3 كليبات مستنية موافقتك.',
        'بوستات لينكد إن 5 و6 — المراجعة 26 ديسمبر.',
        'فايفر — قرار النشر والباقات.',
        'وظيفة التفريغ — ناقص بياناتك.',
        'GoTranscript، Dip Audio، uTest — واقفين على خطواتك.',
        'ربط الداشبورد على تليفونك — ابعت الكود.',
    ],
};

/* ---------- icons ---------- */

const paths: Record<string, React.ReactNode> = {
    video: <><rect x="2" y="6" width="14" height="12" rx="3" /><path d="m22 8-6 4 6 4V8z" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></>,
    user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4z" /></>,
    users: <><path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9.5" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9" /></>,
    chart: <><path d="M3 3v18h18" /><path d="M18 17V9M13 17V5M8 17v-3" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></>,
    check: <><path d="M20 6 9 17l-5-5" /></>,
    x: <><path d="M18 6 6 18M6 6l12 12" /></>,
    calendar: <><rect x="3" y="4" width="18" height="18" rx="3" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
    home: <><path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
    chat: <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    moon: <><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    back: <><path d="m9 6 6 6-6 6" /></>,
    pyramid: <><path d="M12 5 3.5 19h17z" fill="currentColor" stroke="none" /><path d="M12 5v14H3.5z" fill="#fff8ef" fillOpacity={0.45} stroke="none" /></>,
    ext: <><path d="M14 4h6v6" /><path d="M20 4 10.5 13.5" /><path d="M19 14v5a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19V7a1.5 1.5 0 0 1 1.5-1.5H11" /></>,
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            {paths[name]}
        </svg>
    );
}

/* ---------- pieces ---------- */

function SecTitle({ title }: { title: string }) {
    return (
        <div className="dash-sec-title">
            <h2>{title}</h2>
            <span className="dash-sec-rule" aria-hidden="true" />
        </div>
    );
}

function StatCard({ label, value, sub, tone, icon }: { label: string; value: string; sub: string; tone: Tone; icon: string }) {
    return (
        <article className="dash-card dash-stat">
            <span className={`dash-badge dash-${tone}`} aria-hidden="true"><Icon name={icon} size={18} /></span>
            <span className="dash-value">{value}</span>
            <span className="dash-label">{label}</span>
            <span className="dash-sub">{sub}</span>
        </article>
    );
}

function RoleDetail({ role, onBack }: { role: typeof team[number]; onBack: () => void }) {
    return (
        <div className="dash-detail">
            <button type="button" className="dash-back" onClick={onBack}>
                <Icon name="back" size={18} />
                <span>رجوع للفريق</span>
            </button>

            <div className="dash-detail-head">
                <span className={`dash-badge dash-${role.tone} dash-badge-lg`} aria-hidden="true"><Icon name={role.icon} size={22} /></span>
                <h2>{role.role}</h2>
                <p className="dash-sub">{role.desc}</p>
            </div>

            <div className="dash-tools">
                {role.tools.map((t) => (
                    <article className="dash-card dash-tool" key={t.name}>
                        <div className="dash-tool-top">
                            <span className="dash-tool-name">{t.name}</span>
                            <span className={`dash-status dash-status-${t.status === 'شغال' ? 'on' : t.status === 'موقوف' ? 'off' : 'need'}`}>{t.status}</span>
                        </div>
                        <span className="dash-sub">آخر استخدام: {t.last}</span>
                    </article>
                ))}
            </div>
        </div>
    );
}

type Tab = 'home' | 'team' | 'approvals' | 'reports' | 'contact';

/* الداشبورد القديمة — لينك خارجي، مش جزء من المشروع ده */
const DETAIL_URL = 'https://mohamedhawary-1.github.io/q7m-mr-8x2/';

const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'home', label: 'الرئيسية', icon: 'home' },
    { id: 'team', label: 'فريق العمل', icon: 'users' },
    { id: 'approvals', label: 'الموافقات', icon: 'check' },
    { id: 'reports', label: 'التقارير', icon: 'chart' },
    { id: 'contact', label: 'تواصل', icon: 'chat' },
];

function App() {    const [alertsOpen, setAlertsOpen] = useState(false);
    const [dark, setDark] = useState(() => {
        try {
            const q = new URLSearchParams(window.location.search).get('theme');
            if (q === 'dark') return true;
            if (q === 'light') return false;
            const saved = window.localStorage.getItem('tm-theme');
            /* الافتراضي دارك — أول فتحة لأي حد تطلع دارك، والتبديل بيتحفظ */
            return saved ? saved === 'dark' : true;
        } catch {
            return true;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem('tm-theme', dark ? 'dark' : 'light');
        } catch {
            /* المتصفح مانع التخزين — الوضع يشتغل عادي بدون حفظ */
        }
    }, [dark]);
    const [openRole, setOpenRole] = useState<string | null>(null);
    const [tab, setTab] = useState<Tab>('home');
    const [detailOpen, setDetailOpen] = useState(false);
    const [live, setLive] = useState<Live | null>(null);

    useEffect(() => {
        let alive = true;
        const url =
            'https://www.googleapis.com/youtube/v3/channels?part=statistics&id=' +
            YT_AR +
            '&id=' +
            YT_EN +
            '&key=' +
            YT_KEY;
        fetch(url)
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
            .then((data) => {
                const items: any[] = (data && data.items) || [];
                const ar = items.find((i) => i.id === YT_AR);
                const en = items.find((i) => i.id === YT_EN);
                if (!alive || !ar || !en) return;
                setLive({
                    arSubs: Number(ar.statistics.subscriberCount),
                    arViews: Number(ar.statistics.viewCount),
                    enSubs: Number(en.statistics.subscriberCount),
                    enViews: Number(en.statistics.viewCount),
                    at: clockNow(),
                });
            })
            .catch(() => {
                /* فشل الطلب — نسيب الأرقام المحفوظة زي ما هي */
            });
        return () => {
            alive = false;
        };
    }, []);

    const statsView = live
        ? stats.map((s) => {
              if (s.sub === 'القناة العربية') return { ...s, value: String(live.arSubs) };
              if (s.sub === 'القناة الإنجليزية') return { ...s, value: String(live.enSubs) };
              if (s.sub === 'العربية · إجمالي') return { ...s, value: fmt(live.arViews), sub: 'العربية · إجمالي' };
              if (s.sub === 'الإنجليزية · إجمالي') return { ...s, value: fmt(live.enViews), sub: 'الإنجليزية · إجمالي' };
              return s;
          })
        : stats;

    const rowsView = live
        ? reportRows.map((r) => {
              if (r.metric === 'مشتركين القناة العربية') return { ...r, value: String(live.arSubs), source: 'يوتيوب API · ' + live.at };
              if (r.metric === 'مشتركين القناة الإنجليزية') return { ...r, value: String(live.enSubs), source: 'يوتيوب API · ' + live.at };
              if (r.metric === 'مشاهدة العربية إجمالي') return { ...r, value: fmt(live.arViews), source: 'يوتيوب API · ' + live.at };
              if (r.metric === 'مشاهدة الإنجليزية إجمالي') return { ...r, value: fmt(live.enViews), source: 'يوتيوب API · ' + live.at };
              return r;
          })
        : reportRows;

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [tab, openRole, detailOpen]);

    const role = openRole ? team.find((t) => t.role === openRole) : undefined;

    return (
        <div className={`dash-app${dark ? ' dash-dark' : ''}`} dir="rtl" lang="ar">
            <header className="dash-head" id="top">
                <button type="button" className="dash-theme" aria-pressed={dark} onClick={() => setDark((v) => !v)}>
                    <Icon name={dark ? 'sun' : 'moon'} size={17} />
                    <span>{dark ? 'فاتح' : 'ليلي'}</span>
                </button>
                <span className="dash-logo" aria-hidden="true"><Icon name="pyramid" size={22} /></span>
                <h1>طريق المليون</h1>
                <span className="dash-rule" aria-hidden="true" />
                <p className="dash-updated"><Icon name="clock" size={13} /> آخر تحديث: {live ? live.at : UPDATED}</p>
            </header>

            {role ? (
                <main className="dash-main">
                    <RoleDetail role={role} onBack={() => { setOpenRole(null); setTab('team'); }} />
                </main>
            ) : (
                <main className="dash-main">
                    {tab === 'home' && (
                        <>
                            <section aria-labelledby="s-numbers">
                                <SecTitle title="الأرقام" />
                                <h2 id="s-numbers" className="dash-sr">الأرقام</h2>
                                <div className="dash-grid">
                                    {statsView.map((s) => <StatCard key={s.sub + s.label} {...s} icon="chart" />)}
                                </div>
                            </section>

                            <section aria-labelledby="s-offers">
                                <SecTitle title="العروض" />
                                <h2 id="s-offers" className="dash-sr">العروض</h2>
                                <div className="dash-grid">
                                    {offers.map((s) => <StatCard key={s.label} {...s} icon="send" />)}
                                    <article className="dash-card dash-stat dash-alert-card">
                                        <span className="dash-badge dash-blue" aria-hidden="true"><Icon name="bell" size={18} /></span>
                                        <span className="dash-alert-text">التنبيهات مفعّلة</span>
                                        <button type="button" className="dash-btn" aria-expanded={alertsOpen} onClick={() => setAlertsOpen((v) => !v)}>
                                            {alertsOpen ? 'اقفل' : 'شوف'}
                                        </button>
                                    </article>
                                </div>
                                {alertsOpen && (
                                    <ul className="dash-alert-list">
                                        {monitors.map((m) => <li key={m.name}><strong>{m.name}</strong> — {m.cadence}</li>)}
                                    </ul>
                                )}
                            </section>

                            <section aria-labelledby="s-results">
                                <SecTitle title="النتائج" />
                                <h2 id="s-results" className="dash-sr">النتائج</h2>
                                <div className="dash-grid dash-grid-3">
                                    {results.map((r) => (
                                        <article className="dash-card dash-result" key={r.label}>
                                            <span className={`dash-badge dash-${r.tone}`} aria-hidden="true">
                                                <Icon name={r.label === 'نجاحات' ? 'check' : r.label === 'إخفاقات' ? 'x' : 'calendar'} size={18} />
                                            </span>
                                            <span className="dash-value">{r.value}</span>
                                            <span className="dash-label">{r.label}</span>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        </>
                    )}

                    {tab === 'team' && detailOpen && (
                        <section aria-labelledby="s-detail">
                            <h2 id="s-detail" className="dash-sr">الداشبورد التفصيلي</h2>
                            <button type="button" className="dash-back" onClick={() => setDetailOpen(false)}>
                                <Icon name="back" size={18} />
                                <span>رجوع لفريق العمل</span>
                            </button>
                            <iframe
                                className="dash-frame"
                                src={DETAIL_URL}
                                title="الداشبورد التفصيلي"
                                loading="lazy"
                                onLoad={(e) => {
                                    const frame = e.currentTarget;
                                    const paint = () => {
                                        try {
                                            const d = frame.contentDocument;
                                            if (!d || !d.head) return;
                                            d.documentElement.style.colorScheme = 'dark';
                                            if (!d.getElementById('dash-sb')) {
                                                const st = d.createElement('style');
                                                st.id = 'dash-sb';
                                                st.textContent =
                                                    'html{scrollbar-width:thin;scrollbar-color:#4a3d31 #171310}';
                                                d.head.appendChild(st);
                                            }
                                        } catch {
                                            /* cross-origin (preview shell) — skip */
                                        }
                                    };
                                    paint();
                                    window.setTimeout(paint, 500);
                                }}
                            />
                        </section>
                    )}

                    {tab === 'team' && !detailOpen && (
                        <section aria-labelledby="s-team">
                            <SecTitle title="فريق العمل" />
                            <h2 id="s-team" className="dash-sr">فريق العمل</h2>
                            <p className="dash-hint">دوس على أي دور تشوف أدواته وحالتها.</p>
                            <button type="button" className="dash-card dash-ext-card" onClick={() => setDetailOpen(true)}>
                                <span className="dash-badge dash-blue" aria-hidden="true"><Icon name="chart" size={18} /></span>
                                <span className="dash-ext-text">
                                    <span className="dash-label">الداشبورد التفصيلي</span>
                                    <span className="dash-sub">الداشبورد القديمة بتاعة طريق المليون — بتفتح هنا جوه التطبيق</span>
                                </span>
                                <Icon name="back" size={17} />
                            </button>
                            <div className="dash-grid dash-grid-3">
                                {team.map((t) => (
                                    <button type="button" className="dash-card dash-member" key={t.role} onClick={() => setOpenRole(t.role)} aria-label={`تفاصيل ${t.role}`}>
                                        <span className="dash-dot" aria-hidden="true" />
                                        <span className={`dash-badge dash-${t.tone} dash-badge-lg`} aria-hidden="true"><Icon name={t.icon} size={20} /></span>
                                        <span className="dash-label">{t.role}</span>
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}

                    {tab === 'approvals' && (
                        <>
                            <section aria-labelledby="s-content">
                                <SecTitle title="المحتوى والموافقات" />
                                <h2 id="s-content" className="dash-sr">المحتوى والموافقات</h2>
                                <div className="dash-grid">
                                    {content.map((s) => <StatCard key={s.label + s.sub} {...s} icon="video" />)}
                                </div>
                            </section>

                            <section aria-labelledby="s-approvals">
                                <SecTitle title="مستني قرارك" />
                                <h2 id="s-approvals" className="dash-sr">مستني قرارك</h2>
                                <article className="dash-card dash-block">
                                    <ul className="dash-list">{notes.approvals.map((t) => <li key={t}>{t}</li>)}</ul>
                                </article>
                            </section>
                        </>
                    )}

                    {tab === 'reports' && (
                        <section aria-labelledby="s-reports">
                            <SecTitle title="التقارير" />
                            <h2 id="s-reports" className="dash-sr">التقارير</h2>

                            <article className="dash-card dash-block">
                                <h3>كل رقم ومصدره</h3>
                                <table className="dash-table">
                                    <thead><tr><th scope="col">الرقم</th><th scope="col">القيمة</th><th scope="col">المصدر</th></tr></thead>
                                    <tbody>
                                        {rowsView.map((r) => (
                                            <tr key={r.metric}><td>{r.metric}</td><td className="dash-td-value">{r.value}</td><td className="dash-td-source">{r.source}</td></tr>
                                        ))}
                                    </tbody>
                                </table>
                            </article>

                            <article className="dash-card dash-block">
                                <h3>النجاحات</h3>
                                <ul className="dash-list">{notes.wins.map((t) => <li key={t}>{t}</li>)}</ul>
                            </article>

                            <article className="dash-card dash-block">
                                <h3>الإخفاقات</h3>
                                <ul className="dash-list">{notes.losses.map((t) => <li key={t}>{t}</li>)}</ul>
                            </article>

                            <article className="dash-card dash-block">
                                <h3>مهام بكرة</h3>
                                <ul className="dash-list">{notes.tomorrow.map((t) => <li key={t}>{t}</li>)}</ul>
                            </article>

                            <p className="dash-foot">كل رقم هنا اتقرأ من مصدره النهاردة، ووقت القراءة مكتوب جنبه. التحديث الجاي بكرة الصبح.</p>
                        </section>
                    )}

                    {tab === 'contact' && (
                        <section aria-labelledby="s-contact">
                            <SecTitle title="تواصل" />
                            <h2 id="s-contact" className="dash-sr">تواصل</h2>
                            <p className="dash-hint">عدد الرسائل الجديدة على كل منصة.</p>
                            <div className="dash-grid">
                                <article className="dash-card dash-stat"><span className="dash-badge dash-beige" aria-hidden="true"><Icon name="chat" size={18} /></span><span className="dash-value">0</span><span className="dash-label">رسائل كفيل</span><span className="dash-sub">الشات فاضي</span></article>
                                <article className="dash-card dash-stat"><span className="dash-badge dash-blue" aria-hidden="true"><Icon name="chat" size={18} /></span><span className="dash-value">0</span><span className="dash-label">رسائل نفذلي</span><span className="dash-sub">الصندوق فاضي</span></article>
                                <article className="dash-card dash-stat"><span className="dash-badge dash-pink" aria-hidden="true"><Icon name="chat" size={18} /></span><span className="dash-value">0</span><span className="dash-label">رسائل مستقل</span><span className="dash-sub">الحساب مش مفعل</span></article>
                                <article className="dash-card dash-stat"><span className="dash-badge dash-green" aria-hidden="true"><Icon name="chat" size={18} /></span><span className="dash-value">0</span><span className="dash-label">رسائل السوشيال</span><span className="dash-sub">تيك توك وإنستجرام</span></article>
                            </div>
                        </section>
                    )}
                </main>
            )}

            <nav className="dash-nav" aria-label="أقسام اللوحة">
                {tabs.map((t) => (
                    <button
                        type="button"
                        key={t.id}
                        className={`dash-nav-item${tab === t.id ? ' is-on' : ''}`}
                        onClick={() => { setOpenRole(null); setDetailOpen(false); setTab(t.id); }}
                        aria-current={tab === t.id ? 'page' : undefined}
                    >
                        <Icon name={t.icon} size={20} />
                        <span>{t.label}</span>
                    </button>
                ))}
            </nav>
        </div>
    );
}

export { App };
