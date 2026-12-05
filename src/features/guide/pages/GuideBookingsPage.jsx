import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import GuideBookingCard from '../components/GuideBookingCard.jsx';
import GuideStats from '../components/GuideStats.jsx';
import { getAdminUsers } from '../../auth/services/authService.js';

// ---------- localStorage (shared with the tourist side) ----------
// Same key the tourist side (bookingService.js) writes to,
// so a tourist booking shows up here as a request.
const BOOKINGS_KEY = 'wasla_bookings';

function readAll() {
    try {
        const raw = localStorage.getItem(BOOKINGS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

// Tourist side uses Pending / Confirmed / Cancelled.
// On the guide side a cancelled booking is shown as "rejected".
function toGuideStatus(status) {
    const value = String(status || '').toLowerCase();
    return value === 'cancelled' ? 'rejected' : value;
}

// All booking requests that were made for this guide.
function getGuideBookings(guideId) {
    if (!guideId) return [];

    const users = getAdminUsers();

    return readAll()
        .filter(
            (b) => b.itemType === 'guide' && String(b.itemId) === String(guideId)
        )
        .map((b) => {
            const tourist = users.find((u) => String(u.id) === String(b.userId));
            return {
                id: b.id,
                tourist: tourist?.name || 'Tourist',
                touristImage: tourist?.image || '',
                country: tourist?.country || '',
                guests: Number(b.guests) || 1,
                date: b.bookingDate,
                price: Number(b.totalPrice) || 0,
                status: toGuideStatus(b.status),
                createdAt: b.createdAt || '',
                // { key, en, ar } and a free-text message, set when the guide rejects
                rejectionReason: b.rejectionReason || null,
                rejectionMessage: b.rejectionMessage || '',
            };
        })
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

// Accept -> 'confirmed', Reject -> 'rejected'. Only a pending request can change.
// extra = { reason: { key, en, ar }, message } is saved with a rejection.
function setGuideBookingStatus(bookingId, guideId, status, extra = {}) {
    const next = readAll().map((b) => {
        const isTarget =
            b.id === bookingId &&
            b.itemType === 'guide' &&
            String(b.itemId) === String(guideId) &&
            String(b.status).toLowerCase() === 'pending';

        if (!isTarget) return b;

        if (status === 'confirmed') return { ...b, status: 'Confirmed' };

        return {
            ...b,
            status: 'Cancelled',
            rejectionReason: extra.reason || null,
            rejectionMessage: extra.message || '',
        };
    });

    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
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

// ---------- Page ----------
const PAGE_SIZE = 5;
const TABS = ['all', 'pending', 'confirmed', 'rejected'];

const TEXT = {
    en: {
        hello: (name) => `Hello ${name}!`,
        subtitle: "Here's an overview of your booking requests.",
        title: 'Guide Booking Requests',
        search: 'Search by tourist or country...',
        all: 'All', pending: 'Pending', confirmed: 'Confirmed', rejected: 'Rejected',
        total: 'Total Bookings',
        pendingStat: 'Pending Requests',
        confirmedStat: 'Confirmed Bookings',
        rejectedStat: 'Rejected Requests',
        accept: 'Accept', reject: 'Reject',
        guests: (n) => (n === 1 ? '1 Guest' : `${n} Guests`),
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
        emptyTitle: 'No booking requests yet',
        emptyText: 'When a tourist books you, the request will show up here.',
    },
    ar: {
        hello: (name) => `أهلاً ${name}!`,
        subtitle: 'نظرة سريعة على طلبات الحجز الخاصة بك.',
        title: 'طلبات حجز المرشد',
        search: 'ابحث باسم السائح أو الدولة...',
        all: 'الكل', pending: 'قيد الانتظار', confirmed: 'مؤكدة', rejected: 'مرفوضة',
        total: 'إجمالي الحجوزات',
        pendingStat: 'طلبات قيد الانتظار',
        confirmedStat: 'حجوزات مؤكدة',
        rejectedStat: 'طلبات مرفوضة',
        accept: 'قبول', reject: 'رفض',
        guests: (n) => (n === 1 ? 'ضيف واحد' : `${n} ضيوف`),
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
        emptyTitle: 'مفيش طلبات حجز لسه',
        emptyText: 'أول ما سائح يحجزك، الطلب هيظهر هنا.',
    },
};

function GuideBookingsPage() {
    const { language, theme } = usePreferences();
    const { user } = useAuth();
    const isArabic = language === 'ar';
    const isDark = theme === 'dark';
    const tx = TEXT[language] || TEXT.en;
    const firstName = (user?.name || '').trim().split(' ')[0] || (isArabic ? 'مرشدنا' : 'Guide');

    const [bookings, setBookings] = useState([]);
    const [tab, setTab] = useState('all');
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);
    const [rejectingId, setRejectingId] = useState(null);

    // Load this guide's requests from localStorage (and refresh when it changes).
    useEffect(() => {
        const reload = () => setBookings(getGuideBookings(user?.id));
        reload();
        window.addEventListener('storage', reload);
        window.addEventListener('focus', reload);
        return () => {
            window.removeEventListener('storage', reload);
            window.removeEventListener('focus', reload);
        };
    }, [user?.id]);

    const counts = useMemo(() => {
        const c = { all: bookings.length, pending: 0, confirmed: 0, rejected: 0 };
        bookings.forEach((b) => { if (c[b.status] !== undefined) c[b.status] += 1; });
        return c;
    }, [bookings]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return bookings.filter((b) => {
            if (tab !== 'all' && b.status !== tab) return false;
            if (!q) return true;
            return [b.tourist, b.country].join(' ').toLowerCase().includes(q);
        });
    }, [bookings, tab, query]);

    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    function changeStatus(id, status, extra) {
        setGuideBookingStatus(id, user?.id, status, extra);
        setBookings(getGuideBookings(user?.id));
    }

    function confirmReject({ reason, message }) {
        changeStatus(rejectingId, 'rejected', { reason, message });
        setRejectingId(null);
    }

    function selectTab(next) {
        setTab(next);
        setPage(1);
    }

    return (
        <div dir={isArabic ? 'rtl' : 'ltr'} className="mx-auto w-full max-w-7xl space-y-6">
            {/* Hero */}
            <section
                className="relative overflow-hidden rounded-2xl p-6 shadow-lg sm:p-8 lg:p-10"
                style={{
                    background: isDark
                        ? 'linear-gradient(115deg, var(--wasla-surface) 0%, var(--wasla-surface-alt) 55%, var(--wasla-primary-soft) 150%)'
                        : 'linear-gradient(115deg, var(--wasla-primary) 0%, var(--wasla-primary-dark) 55%, var(--wasla-accent-dark) 150%)',
                    color: isDark ? 'var(--wasla-text)' : '#ffffff',
                    border: '1px solid var(--wasla-border)',
                }}
            >
                <div className="relative z-10 flex items-center gap-3">
                    <CalendarCheck size={32} className="shrink-0 text-[#FFB17F]" />
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{tx.hello(firstName)} 👋</h1>
                </div>
                <p className="relative z-10 mt-3 max-w-xl text-sm leading-7 opacity-80 sm:text-base">{tx.subtitle}</p>

                <div className="pointer-events-none absolute -bottom-24 -end-10 h-56 w-56 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -bottom-16 -end-2 h-40 w-40 rounded-full border border-white/10" />
            </section>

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

                <div className="mt-5 flex flex-wrap gap-2" role="tablist">
                    {TABS.map((t) => (
                        <button
                            key={t}
                            type="button"
                            role="tab"
                            aria-selected={tab === t}
                            onClick={() => selectTab(t)}
                            className="rounded-full px-4 py-2 text-sm font-semibold transition"
                            style={
                                tab === t
                                    ? { backgroundColor: 'var(--wasla-accent)', color: '#fff' }
                                    : { backgroundColor: 'var(--wasla-surface-alt)', color: 'var(--wasla-text-secondary)' }
                            }
                        >
                            {tx[t]} ({counts[t]})
                        </button>
                    ))}
                </div>

                <div className="mt-3 divide-y divide-[var(--wasla-border)]">
                    {shown.length === 0 && (
                        <div className="py-14 text-center">
                            <p className="font-bold text-[var(--wasla-text)]">{tx.emptyTitle}</p>
                            <p className="mt-1 text-sm text-[var(--wasla-muted)]">{tx.emptyText}</p>
                        </div>
                    )}
                    {shown.map((b) => (
                        <GuideBookingCard
                            key={b.id}
                            booking={b}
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