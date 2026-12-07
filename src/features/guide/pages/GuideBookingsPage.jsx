import { useEffect, useMemo, useState } from 'react';
import {
    ArrowRight,
    CalendarCheck,
    CalendarX,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Clock,
    FlaskConical,
    Search,
    Trash2,
    X,
    XCircle,
} from 'lucide-react';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import GuideBookingCard from '../components/GuideBookingCard.jsx';
import GuideStats from '../components/GuideStats.jsx';
import Skyline from '../../guides/components/Skyline.jsx';
import { guideName } from '../../guides/guideUtils.js';

// ---------- Guides data (to show the booked guide's photo and name) ----------
// Vite finds guides.json anywhere under src/, so the path does not need to be exact.
// If your guides live in a .js file instead of guides.json, replace this block with
// a normal import and build `guidesList` from it.
const guidesModules = import.meta.glob('../../../**/guides.json', { eager: true });
const rawGuides = Object.values(guidesModules)[0]?.default ?? [];
const guidesList = Array.isArray(rawGuides) ? rawGuides : rawGuides?.guides ?? [];

const guidesById = new Map(
    guidesList.map((g) => [String(g.id ?? g.slug), g])
);

// ---------- localStorage (shared with the tourist side) ----------
// The tourist booking flow saves guide bookings under this key as:
// { id, status, createdAt, guideId, guideNameEn, guideNameAr, date, days, travelers, pricePerDay, total }
const BOOKINGS_KEY = 'wasla-guide-bookings';
const IS_DEV = import.meta.env.DEV;

// A pending request expires when the trip is less than 24 hours away
// (same rule the tourist side uses).
const EXPIRE_HOURS = 24;

function readAll() {
    try {
        const raw = localStorage.getItem(BOOKINGS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeAll(list) {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
}

function isExpiredDate(dateStr) {
    if (!dateStr) return false;
    const start = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(start.getTime())) return false;
    return start.getTime() - EXPIRE_HOURS * 3600 * 1000 <= Date.now();
}

// Cancelled / rejected -> "rejected", and an old pending -> "expired".
function toGuideStatus(status, date) {
    const value = String(status || '').toLowerCase();
    if (value === 'cancelled' || value === 'rejected') return 'rejected';
    if (value === 'pending' && isExpiredDate(date)) return 'expired';
    return value;
}

// The guide id the tourist side books against (guides.json id, e.g. "guide-002").
// It comes from the guide's account (user.guideId).
function resolveGuideId(user) {
    return user?.guideId || '';
}

// While the account still has no guideId, dev mode shows every guide booking
// so the page can be tried. In production it shows only the guide's own.
function matchesGuide(b, guideId) {
    return guideId ? String(b.guideId) === String(guideId) : IS_DEV;
}

// All booking requests that were made for this guide.
function getGuideBookings(guideId) {
    return readAll()
        .filter((b) => matchesGuide(b, guideId))
        .map((b) => ({
            id: b.id,
            // Kept so the page can look up the booked guide (photo + name).
            guideId: b.guideId,
            guideNameEn: b.guideNameEn || '',
            guideNameAr: b.guideNameAr || '',
            // The tourist side does not save the tourist's name yet, the card shows a fallback.
            tourist: b.touristName || b.userName || '',
            touristImage: b.touristImage || '',
            country: b.touristCountry || '',
            trip: b.tripName || '',
            days: Number(b.days) || 0,
            guests: Number(b.travelers ?? b.guests) || 1,
            date: b.date,
            price: Number(b.total ?? b.totalPrice) || 0,
            status: toGuideStatus(b.status, b.date),
            createdAt: b.createdAt || '',
            // { key, en, ar } and a free-text message, set when the guide rejects
            rejectionReason: b.rejectionReason || null,
            rejectionMessage: b.rejectionMessage || '',
        }))
        .sort((x, y) => String(y.createdAt).localeCompare(String(x.createdAt)));
}

// Adds the name and photo shown on the card.
// Priority: the tourist's own data -> the booked guide from guides.json -> the name saved in the booking.
function withCardIdentity(booking, isArabic) {
    const guide = guidesById.get(String(booking.guideId));
    const savedGuideName = isArabic
        ? booking.guideNameAr || booking.guideNameEn
        : booking.guideNameEn || booking.guideNameAr;

    return {
        ...booking,
        tourist: booking.tourist || (guide ? guideName(guide, isArabic) : savedGuideName) || '',
        touristImage: booking.touristImage || guide?.imageUrl || '',
    };
}

// Accept -> 'confirmed', Reject -> 'rejected'. Only a pending, non-expired request can change.
// extra = { reason: { key, en, ar }, message } is saved with a rejection.
function setGuideBookingStatus(bookingId, guideId, status, extra = {}) {
    const next = readAll().map((b) => {
        const isTarget =
            b.id === bookingId &&
            matchesGuide(b, guideId) &&
            String(b.status).toLowerCase() === 'pending' &&
            !isExpiredDate(b.date);

        if (!isTarget) return b;

        if (status === 'confirmed') return { ...b, status: 'confirmed' };

        return {
            ...b,
            status: 'rejected',
            rejectionReason: extra.reason || null,
            rejectionMessage: extra.message || '',
        };
    });

    writeAll(next);
}

// ---------- Reject dialog ----------
const REJECT_REASONS = [
    { key: 'unavailable', en: "I'm not available on that date", ar: 'مش متاح في التاريخ ده' },
    { key: 'booked', en: 'I already have another booking', ar: 'عندي حجز تاني في الوقت ده' },
    { key: 'area', en: 'The trip is outside my area', ar: 'الرحلة برا نطاق شغلي' },
    { key: 'other', en: 'Other reason', ar: 'سبب تاني' },
];

const fieldClass =
    'w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface-alt)] px-4 py-3 text-sm text-[var(--wasla-text)] outline-none focus:border-[var(--wasla-accent)]';

/** onConfirm({ reason: { key, en, ar }, message }) / onClose() */
function RejectReasonModal({ tx, isArabic, onConfirm, onClose }) {
    const [reasonKey, setReasonKey] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    function submit(e) {
        e.preventDefault();

        if (!reasonKey) return setError(tx.reasonRequired);
        if (reasonKey === 'other' && !message.trim()) return setError(tx.messageRequired);

        const reason = REJECT_REASONS.find((r) => r.key === reasonKey);
        onConfirm({ reason, message: message.trim() });
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={onClose}
        >
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby="reject-title"
                dir={isArabic ? 'rtl' : 'ltr'}
                onClick={(e) => e.stopPropagation()}
                onSubmit={submit}
                className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-6 shadow-xl"
            >
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2 id="reject-title" className="text-lg font-bold text-[var(--wasla-text)]">
                            {tx.rejectTitle}
                        </h2>
                        <p className="mt-1 text-sm text-[var(--wasla-muted)]">{tx.rejectHint}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={tx.cancel}
                        className="text-[var(--wasla-muted)] hover:text-[var(--wasla-text)]"
                    >
                        <X size={20} />
                    </button>
                </div>

                <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-[var(--wasla-text-secondary)]">{tx.reasonLabel}</span>
                    <select
                        value={reasonKey}
                        onChange={(e) => { setReasonKey(e.target.value); setError(''); }}
                        className={fieldClass}
                    >
                        <option value="">{tx.reasonPlaceholder}</option>
                        {REJECT_REASONS.map((r) => (
                            <option key={r.key} value={r.key}>
                                {isArabic ? r.ar : r.en}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-[var(--wasla-text-secondary)]">{tx.messageLabel}</span>
                    <textarea
                        rows={4}
                        maxLength={300}
                        value={message}
                        onChange={(e) => { setMessage(e.target.value); setError(''); }}
                        placeholder={tx.messagePlaceholder}
                        className={`${fieldClass} resize-none`}
                    />
                </label>

                {error && (
                    <p role="alert" className="text-sm font-semibold" style={{ color: 'var(--wasla-danger)' }}>
                        {error}
                    </p>
                )}

                <div className="flex justify-end gap-2 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full border border-[var(--wasla-border)] px-5 py-2 text-sm font-semibold text-[var(--wasla-text)] hover:bg-[var(--wasla-surface-alt)]"
                    >
                        {tx.cancel}
                    </button>
                    <button
                        type="submit"
                        className="rounded-full px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
                        style={{ backgroundColor: 'var(--wasla-danger)' }}
                    >
                        {tx.confirmReject}
                    </button>
                </div>
            </form>
        </div>
    );
}

// ---------- Demo data (dev only) ----------
// Writes fake requests into the same localStorage key so you can try every state.
// Every demo record has an id starting with "demo-", so it can be removed safely.
const DEMO_PREFIX = 'demo-';
const SHOW_DEMO_TOOLS = IS_DEV;

function isoDay(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
}

function makeDemoBookings(guideId) {
    // [name, country, days, travelers, price per day, status, day offset, rejection reason key]
    const rows = [
        ['Emma Johnson', 'United Kingdom', 3, 2, 600, 'pending', 5],
        ['Lucas Meyer', 'Germany', 2, 3, 400, 'pending', 9],
        ['Sofia Rossi', 'Italy', 1, 1, 1500, 'pending', 2],
        ['Omar Hassan', 'Jordan', 4, 4, 800, 'pending', 14],
        ['Chloe Martin', 'France', 1, 2, 1200, 'pending', 1],
        ['Yuki Tanaka', 'Japan', 2, 2, 800, 'pending', 0],
        ['Noah Williams', 'United States', 3, 2, 700, 'pending', -3],
        ['Layla Ahmed', 'UAE', 3, 3, 970, 'confirmed', 4],
        ['Mateo García', 'Spain', 5, 2, 700, 'confirmed', 20],
        ['Anna Kowalski', 'Poland', 2, 1, 850, 'rejected', 6, 'unavailable'],
        ['Liam Brown', 'Canada', 4, 5, 650, 'rejected', 10, 'other'],
    ];

    return rows.map(([name, country, days, travelers, perDay, status, offset, reasonKey], i) => {
        const reason = reasonKey ? REJECT_REASONS.find((r) => r.key === reasonKey) : null;
        return {
            id: `${DEMO_PREFIX}${i + 1}`,
            status,
            createdAt: new Date(Date.now() - (i + 1) * 3600 * 1000 * 5).toISOString(),
            guideId: guideId || 'guide-002',
            guideNameEn: 'Demo Guide',
            guideNameAr: 'مرشد تجريبي',
            date: isoDay(offset),
            days,
            travelers,
            pricePerDay: perDay,
            total: perDay * days,
            touristName: name,
            touristCountry: country,
            rejectionReason: reason,
            rejectionMessage: reasonKey === 'other' ? 'Sorry, I will be traveling that week.' : '',
        };
    });
}

function loadDemoBookings(guideId) {
    const rest = readAll().filter((b) => !String(b.id).startsWith(DEMO_PREFIX));
    writeAll([...rest, ...makeDemoBookings(guideId)]);
}

function clearDemoBookings() {
    writeAll(readAll().filter((b) => !String(b.id).startsWith(DEMO_PREFIX)));
}

// ---------- Hero ----------
const RING_RADIUS = 40;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** Confirmed rate ring: confirmed bookings out of all bookings. */
function ConfirmedRate({ counts, tx }) {
    const total = counts.all || 0;
    const percent = total ? Math.round((counts.confirmed / total) * 100) : 0;

    return (
        <div
            className="flex items-center gap-5 rounded-2xl p-5 backdrop-blur-md"
            style={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.18)',
            }}
        >
            <div className="relative h-24 w-24 shrink-0">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
                    <circle cx="50" cy="50" r={RING_RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="9" />
                    <circle
                        cx="50"
                        cy="50"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="var(--wasla-success)"
                        strokeWidth="9"
                        strokeLinecap="round"
                        strokeDasharray={`${(percent / 100) * RING_LENGTH} ${RING_LENGTH}`}
                    />
                </svg>
                <span
                    className="absolute inset-0 flex items-center justify-center text-xl font-extrabold"
                    style={{ color: 'var(--wasla-success)' }}
                >
                    {percent}%
                </span>
            </div>

            <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider opacity-70">{tx.rateLabel}</p>
                <p className="mt-1 text-xl font-extrabold">{tx.rateTitle}</p>
                <p className="mt-1 text-sm opacity-75">{tx.rateOf(counts.confirmed, total)}</p>
            </div>
        </div>
    );
}

function GuideHero({ tx, isDark, firstName, counts, onReview }) {
    const hasPending = counts.pending > 0;
    const glass = {
        backgroundColor: 'rgba(255,255,255,0.10)',
        border: '1px solid rgba(255,255,255,0.22)',
    };

    return (
        <section
            className="relative overflow-hidden rounded-3xl p-6 shadow-lg sm:p-8 lg:p-10"
            style={{
                background: isDark
                    ? 'linear-gradient(120deg, var(--wasla-surface) 0%, var(--wasla-surface-alt) 60%, var(--wasla-primary-soft) 160%)'
                    : 'linear-gradient(120deg, var(--wasla-primary-dark) 0%, var(--wasla-primary) 55%, var(--wasla-accent-dark) 170%)',
                color: isDark ? 'var(--wasla-text)' : '#ffffff',
                border: '1px solid var(--wasla-border)',
            }}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -end-16 h-72 w-72 rounded-full blur-3xl"
                style={{ background: 'radial-gradient(circle, rgba(242,106,46,0.40) 0%, transparent 70%)' }}
            />
            <Skyline className="pointer-events-none absolute bottom-0 end-0 h-40 w-auto opacity-[0.12] sm:h-56 rtl:-scale-x-100" />

            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
                <div>
                    <span
                        className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold"
                        style={glass}
                    >
                        <CalendarCheck size={15} className="text-[#FFB17F]" />
                        {tx.heroBadge}
                    </span>

                    <h1 className="mt-4 flex items-center gap-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
                        <CalendarCheck size={38} className="hidden shrink-0 text-[#FFB17F] sm:block" />
                        <span>{tx.hello(firstName)}</span>
                    </h1>

                    <p className="mt-4 max-w-xl text-sm leading-7 opacity-80 sm:text-base">{tx.subtitle}</p>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold" style={glass}>
                            <Clock size={15} className="text-[#FFB17F]" />
                            {hasPending ? tx.heroWaiting(counts.pending) : tx.heroClear}
                        </span>

                        {hasPending && (
                            <button
                                type="button"
                                onClick={onReview}
                                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:opacity-95"
                                style={{ backgroundColor: 'var(--wasla-accent)' }}
                            >
                                {tx.heroCta}
                                <ArrowRight size={16} className="rtl:rotate-180" />
                            </button>
                        )}
                    </div>
                </div>

                <div className="lg:justify-self-end">
                    <ConfirmedRate counts={counts} tx={tx} />
                </div>
            </div>
        </section>
    );
}

// ---------- Page ----------
const PAGE_SIZE = 5;
const TABS = ['all', 'pending', 'confirmed', 'rejected', 'expired'];
const TAB_META = {
    all: { icon: ClipboardList, color: 'var(--wasla-primary-light)' },
    pending: { icon: Clock, color: 'var(--wasla-warning)' },
    confirmed: { icon: CheckCircle2, color: 'var(--wasla-success)' },
    rejected: { icon: XCircle, color: 'var(--wasla-danger)' },
    expired: { icon: CalendarX, color: 'var(--wasla-muted)' },
};

const TEXT = {
    en: {
        hello: (name) => `Hello ${name}!`,
        subtitle: "Here's an overview of your booking requests.",
        heroWaiting: (n) => (n === 1 ? '1 request is waiting for your reply' : `${n} requests are waiting for your reply`),
        heroClear: "You're all caught up. No pending requests!",
        heroCta: 'Review pending',
        heroBadge: 'Booking Management & Tracking',
        rateLabel: 'Confirmed rate',
        rateTitle: 'Confirmed Bookings',
        rateOf: (c, t) => `${c} of ${t} bookings`,
        totalDesc: 'All your requests',
        pendingDesc: 'Awaiting your reply',
        confirmedDesc: 'Accepted by you',
        rejectedDesc: 'Declined by you',
        expiredDesc: 'Reply deadline passed',
        title: 'Guide Booking Requests',
        search: 'Search by tourist, country or trip...',
        all: 'All', pending: 'Pending', confirmed: 'Confirmed', rejected: 'Rejected', expired: 'Expired',
        total: 'Total Bookings',
        pendingStat: 'Pending Requests',
        confirmedStat: 'Confirmed Bookings',
        rejectedStat: 'Rejected Requests',
        expiredStat: 'Expired Requests',
        accept: 'Accept', reject: 'Reject',
        guests: (n) => (n === 1 ? '1 Guest' : `${n} Guests`),
        daysLeft: (n) => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`),
        rejectTitle: 'Reject this request',
        rejectHint: 'The tourist will see your reason and message.',
        reasonLabel: 'Reason for rejection',
        reasonPlaceholder: 'Choose a reason',
        reasonRequired: 'Please choose a reason.',
        messageLabel: 'Message to the tourist',
        messagePlaceholder: 'Write a short message (optional)...',
        messageRequired: 'Please write a message for "Other reason".',
        confirmReject: 'Reject request',
        cancel: 'Cancel',
        rejectionReason: 'Reason',
        expiredNote: 'This request expired because it was not answered before the trip date got too close.',
        touristFallback: 'Tourist',
        tripDays: (n) => (n === 1 ? '1-day trip' : `${n}-day trip`),
        emptyTitle: 'No booking requests yet',
        emptyText: 'When a tourist books you, the request will show up here.',
        loadDemo: 'Load demo data',
        clearDemo: 'Clear demo data',
        demoLabel: 'Dev tools',
    },
    ar: {
        hello: (name) => `أهلاً ${name}!`,
        subtitle: 'نظرة سريعة على طلبات الحجز الخاصة بك.',
        heroWaiting: (n) => (n === 1 ? 'في طلب واحد مستنيك ترد عليه' : `في ${n} طلبات مستنياك ترد عليها`),
        heroClear: 'خلّصت كل الطلبات، مفيش حاجة معلّقة!',
        heroCta: 'راجع الطلبات المعلّقة',
        heroBadge: 'إدارة ومتابعة الحجوزات',
        rateLabel: 'نسبة التأكيد',
        rateTitle: 'الحجوزات المؤكدة',
        rateOf: (c, t) => `${c} من ${t} حجز`,
        totalDesc: 'كل طلباتك',
        pendingDesc: 'في انتظار ردك',
        confirmedDesc: 'تم قبولها',
        rejectedDesc: 'تم رفضها',
        expiredDesc: 'فات ميعاد الرد',
        title: 'طلبات حجز المرشد',
        search: 'ابحث باسم السائح أو الدولة أو الرحلة...',
        all: 'الكل', pending: 'قيد الانتظار', confirmed: 'مؤكدة', rejected: 'مرفوضة', expired: 'منتهية',
        total: 'إجمالي الحجوزات',
        pendingStat: 'طلبات قيد الانتظار',
        confirmedStat: 'حجوزات مؤكدة',
        rejectedStat: 'طلبات مرفوضة',
        expiredStat: 'طلبات منتهية',
        accept: 'قبول', reject: 'رفض',
        guests: (n) => (n === 1 ? 'ضيف واحد' : `${n} ضيوف`),
        daysLeft: (n) => (n === 0 ? 'النهارده' : n === 1 ? 'بكرة' : `بعد ${n} يوم`),
        rejectTitle: 'رفض الطلب',
        rejectHint: 'السائح هيشوف السبب والرسالة.',
        reasonLabel: 'سبب الرفض',
        reasonPlaceholder: 'اختار السبب',
        reasonRequired: 'من فضلك اختار سبب.',
        messageLabel: 'رسالة للسائح',
        messagePlaceholder: 'اكتب رسالة قصيرة (اختياري)...',
        messageRequired: 'اكتب رسالة لو السبب "سبب تاني".',
        confirmReject: 'رفض الطلب',
        cancel: 'إلغاء',
        rejectionReason: 'السبب',
        expiredNote: 'الطلب ده انتهى لأنه ماتردّش عليه قبل ما ميعاد الرحلة يقرّب.',
        touristFallback: 'سائح',
        tripDays: (n) => (n === 1 ? 'رحلة يوم واحد' : `رحلة ${n} أيام`),
        emptyTitle: 'مفيش طلبات حجز لسه',
        emptyText: 'أول ما سائح يحجزك، الطلب هيظهر هنا.',
        loadDemo: 'تحميل بيانات تجريبية',
        clearDemo: 'مسح البيانات التجريبية',
        demoLabel: 'أدوات المطوّر',
    },
};

function GuideBookingsPage() {
    const { language, theme } = usePreferences();
    const { user } = useAuth();
    const isArabic = language === 'ar';
    const isDark = theme === 'dark';
    const tx = TEXT[language] || TEXT.en;
    const firstName = (user?.name || '').trim().split(' ')[0] || (isArabic ? 'مرشدنا' : 'Guide');
    const guideId = resolveGuideId(user);

    const [bookings, setBookings] = useState([]);
    const [tab, setTab] = useState('all');
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);
    const [rejectingId, setRejectingId] = useState(null);

    // Load this guide's requests from localStorage and keep them fresh:
    // other tabs (storage), coming back to the tab (focus/visibility), and a
    // light timer so a pending request flips to "expired" without a refresh.
    useEffect(() => {
        const reload = () => setBookings(getGuideBookings(guideId));
        reload();

        const timer = setInterval(reload, 15000);
        window.addEventListener('storage', reload);
        window.addEventListener('focus', reload);
        document.addEventListener('visibilitychange', reload);

        return () => {
            clearInterval(timer);
            window.removeEventListener('storage', reload);
            window.removeEventListener('focus', reload);
            document.removeEventListener('visibilitychange', reload);
        };
    }, [guideId]);

    const counts = useMemo(() => {
        const c = { all: bookings.length, pending: 0, confirmed: 0, rejected: 0, expired: 0 };
        bookings.forEach((b) => { if (c[b.status] !== undefined) c[b.status] += 1; });
        return c;
    }, [bookings]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return bookings.filter((b) => {
            if (tab !== 'all' && b.status !== tab) return false;
            if (!q) return true;
            // Search by the name that is actually shown on the card.
            const shownName = withCardIdentity(b, isArabic).tourist;
            return [shownName, b.country, b.trip].join(' ').toLowerCase().includes(q);
        });
    }, [bookings, tab, query, isArabic]);

    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    // If the list shrinks (filter / reject), never stay on a page that no longer exists.
    useEffect(() => {
        if (page > pages) setPage(pages);
    }, [page, pages]);

    function refresh() {
        setBookings(getGuideBookings(guideId));
    }

    function changeStatus(id, status, extra) {
        setGuideBookingStatus(id, guideId, status, extra);
        refresh();
    }

    function confirmReject({ reason, message }) {
        changeStatus(rejectingId, 'rejected', { reason, message });
        setRejectingId(null);
    }

    function selectTab(next) {
        setTab(next);
        setPage(1);
    }

    const hasDemo = bookings.some((b) => String(b.id).startsWith(DEMO_PREFIX));

    return (
        <div dir={isArabic ? 'rtl' : 'ltr'} className="mx-auto w-full max-w-7xl space-y-6">
            {/* Hero */}
            <GuideHero
                tx={tx}
                isDark={isDark}
                firstName={firstName}
                counts={counts}
                onReview={() => selectTab('pending')}
            />

            <GuideStats counts={counts} tx={tx} active={tab} onSelect={selectTab} />

            {/* Requests list */}
            <section className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="flex items-center gap-3 text-xl font-bold text-[var(--wasla-text)]">
                        <span className="h-7 w-1 rounded bg-[var(--wasla-accent)]" />
                        {tx.title}
                    </h2>

                    <label className="flex h-11 w-full items-center gap-2 rounded-full border border-[var(--wasla-border)] bg-[var(--wasla-surface-alt)] px-4 sm:w-72">
                        <Search size={16} className="shrink-0 text-[var(--wasla-muted)]" />
                        <span className="sr-only">{tx.search}</span>
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                            placeholder={tx.search}
                            className="h-full w-full bg-transparent text-sm text-[var(--wasla-text)] outline-none placeholder:text-[var(--wasla-muted)]"
                        />
                    </label>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-b border-[var(--wasla-border)] pb-5" role="tablist">
                    {TABS.map((t) => {
                        const { icon: Icon, color } = TAB_META[t];
                        const isActive = tab === t;

                        return (
                            <button
                                key={t}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => selectTab(t)}
                                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition"
                                style={
                                    isActive
                                        ? { backgroundColor: 'var(--wasla-accent)', color: '#fff' }
                                        : { color: 'var(--wasla-text-secondary)' }
                                }
                            >
                                <Icon size={16} />
                                {tx[t]}
                                <span
                                    className="min-w-6 rounded-full px-2 py-0.5 text-center text-xs font-bold"
                                    style={
                                        isActive
                                            ? { backgroundColor: 'rgba(255,255,255,0.25)', color: '#fff' }
                                            : { backgroundColor: color, color: '#fff' }
                                    }
                                >
                                    {counts[t]}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="mt-5 space-y-4">
                    {shown.length === 0 && (
                        <div className="py-14 text-center">
                            <p className="font-bold text-[var(--wasla-text)]">{tx.emptyTitle}</p>
                            <p className="mt-1 text-sm text-[var(--wasla-muted)]">{tx.emptyText}</p>
                        </div>
                    )}
                    {shown.map((b) => (
                        <GuideBookingCard
                            key={b.id}
                            booking={withCardIdentity(b, isArabic)}
                            tx={tx}
                            isArabic={isArabic}
                            onAccept={(id) => changeStatus(id, 'confirmed')}
                            onReject={(id) => setRejectingId(id)}
                        />
                    ))}
                </div>

                {pages > 1 && (
                    <div className="mt-4 flex items-center justify-center gap-2">
                        <button
                            type="button"
                            aria-label="Previous page"
                            disabled={page === 1}
                            onClick={() => setPage((p) => p - 1)}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--wasla-surface-alt)] text-[var(--wasla-text)] disabled:opacity-40"
                        >
                            <ChevronLeft size={16} className="rtl:rotate-180" />
                        </button>
                        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                            <button
                                key={n}
                                type="button"
                                onClick={() => setPage(n)}
                                aria-current={page === n ? 'page' : undefined}
                                className="h-9 w-9 rounded-full text-sm font-semibold"
                                style={
                                    page === n
                                        ? { backgroundColor: 'var(--wasla-accent)', color: '#fff' }
                                        : { backgroundColor: 'var(--wasla-surface-alt)', color: 'var(--wasla-text)' }
                                }
                            >
                                {n}
                            </button>
                        ))}
                        <button
                            type="button"
                            aria-label="Next page"
                            disabled={page === pages}
                            onClick={() => setPage((p) => p + 1)}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--wasla-surface-alt)] text-[var(--wasla-text)] disabled:opacity-40"
                        >
                            <ChevronRight size={16} className="rtl:rotate-180" />
                        </button>
                    </div>
                )}
            </section>

            {/* Demo tools: only visible with `npm run dev`, remove before final merge if you want */}
            {SHOW_DEMO_TOOLS && (
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--wasla-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                        <FlaskConical size={14} /> {tx.demoLabel}:
                    </span>
                    <button
                        type="button"
                        onClick={() => { loadDemoBookings(guideId); refresh(); }}
                        className="rounded-full border border-[var(--wasla-border)] px-3 py-1.5 font-semibold text-[var(--wasla-text)] hover:bg-[var(--wasla-surface-alt)]"
                    >
                        {tx.loadDemo}
                    </button>
                    {hasDemo && (
                        <button
                            type="button"
                            onClick={() => { clearDemoBookings(); refresh(); }}
                            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-semibold hover:opacity-80"
                            style={{ color: 'var(--wasla-danger)', borderColor: 'var(--wasla-danger)' }}
                        >
                            <Trash2 size={13} /> {tx.clearDemo}
                        </button>
                    )}
                </div>
            )}

            {rejectingId && (
                <RejectReasonModal
                    tx={tx}
                    isArabic={isArabic}
                    onConfirm={confirmReject}
                    onClose={() => setRejectingId(null)}
                />
            )}
        </div>
    );
}

export default GuideBookingsPage;