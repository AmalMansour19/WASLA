import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import GuideBookingCard from '../components/GuideBookingCard.jsx';
import GuideStats from '../components/GuideStats.jsx';
import { BOOKINGS } from '../bookingsData.js';

const PAGE_SIZE = 5;
const TABS = ['all', 'pending', 'confirmed', 'rejected'];

const TEXT = {
    en: {
        title: 'My Bookings',
        search: 'Search by tourist or place...',
        all: 'All', pending: 'Pending', confirmed: 'Confirmed', rejected: 'Rejected',
        total: 'Total Bookings',
        pendingStat: 'Pending Requests',
        confirmedStat: 'Confirmed Bookings',
        rejectedStat: 'Rejected Requests',
        accept: 'Accept', reject: 'Reject',
        guests: (n) => (n === 1 ? '1 Guest' : `${n} Guests`),
        emptyTitle: 'No bookings found',
        emptyText: 'Try another tab or a different search.',
    },
    ar: {
        title: 'حجوزاتي',
        search: 'ابحث باسم السائح أو المكان...',
        all: 'الكل', pending: 'قيد الانتظار', confirmed: 'مؤكدة', rejected: 'مرفوضة',
        total: 'إجمالي الحجوزات',
        pendingStat: 'طلبات قيد الانتظار',
        confirmedStat: 'حجوزات مؤكدة',
        rejectedStat: 'طلبات مرفوضة',
        accept: 'قبول', reject: 'رفض',
        guests: (n) => (n === 1 ? 'ضيف واحد' : `${n} ضيوف`),
        emptyTitle: 'مفيش حجوزات',
        emptyText: 'جرّب تبويب تاني أو بحث مختلف.',
    },
};

function GuideBookingsPage() {
    const { language } = usePreferences();
    const isArabic = language === 'ar';
    const tx = TEXT[language] || TEXT.en;

    const [bookings, setBookings] = useState(BOOKINGS);
    const [tab, setTab] = useState('all');
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);

    const counts = useMemo(() => {
        const c = { all: bookings.length, pending: 0, confirmed: 0, rejected: 0 };
        bookings.forEach((b) => { c[b.status] += 1; });
        return c;
    }, [bookings]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return bookings.filter((b) => {
            if (tab !== 'all' && b.status !== tab) return false;
            if (!q) return true;
            return [b.tourist, b.tourEn, b.tourAr].join(' ').toLowerCase().includes(q);
        });
    }, [bookings, tab, query]);

    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    // Only a pending request can change status.
    function changeStatus(id, status) {
        setBookings((list) =>
            list.map((b) => (b.id === id && b.status === 'pending' ? { ...b, status } : b))
        );
    }

    return (
        <div className="space-y-6 p-4 sm:p-6">
            <GuideStats counts={counts} tx={tx} />

            <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h1 className="flex items-center gap-3 text-2xl font-bold">
                        <span className="h-7 w-1 rounded bg-[var(--primary,#f26a2e)]" />
                        {tx.title}
                    </h1>
                    <label className="flex h-11 w-full items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 sm:w-72 dark:border-white/10 dark:bg-white/5">
                        <Search size={16} className="shrink-0 text-gray-400" />
                        <span className="sr-only">{tx.search}</span>
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                            placeholder={tx.search}
                            className="h-full w-full bg-transparent text-sm outline-none"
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
                            onClick={() => { setTab(t); setPage(1); }}
                            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                                tab === t
                                    ? 'bg-[var(--primary,#f26a2e)] text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-white/10 dark:text-gray-300 dark:hover:bg-white/20'
                            }`}
                        >
                            {tx[t]} ({counts[t]})
                        </button>
                    ))}
                </div>

                <div className="mt-5 divide-y divide-gray-100 dark:divide-white/10">
                    {shown.length === 0 && (
                        <div className="py-14 text-center">
                            <p className="font-bold">{tx.emptyTitle}</p>
                            <p className="mt-1 text-sm text-gray-500">{tx.emptyText}</p>
                        </div>
                    )}
                    {shown.map((b) => (
                        <GuideBookingCard
                            key={b.id}
                            booking={b}
                            tx={tx}
                            isArabic={isArabic}
                            onAccept={(id) => changeStatus(id, 'confirmed')}
                            onReject={(id) => changeStatus(id, 'rejected')}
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
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 disabled:opacity-40 dark:bg-white/10"
                        >
                            <ChevronLeft size={16} className="rtl:rotate-180" />
                        </button>
                        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                            <button
                                key={n}
                                type="button"
                                onClick={() => setPage(n)}
                                aria-current={page === n ? 'page' : undefined}
                                className={`h-9 w-9 rounded-full text-sm font-semibold ${
                                    page === n ? 'bg-[var(--primary,#f26a2e)] text-white' : 'bg-gray-100 dark:bg-white/10'
                                }`}
                            >
                                {n}
                            </button>
                        ))}
                        <button
                            type="button"
                            aria-label="Next page"
                            disabled={page === pages}
                            onClick={() => setPage((p) => p + 1)}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 disabled:opacity-40 dark:bg-white/10"
                        >
                            <ChevronRight size={16} className="rtl:rotate-180" />
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}

export default GuideBookingsPage;