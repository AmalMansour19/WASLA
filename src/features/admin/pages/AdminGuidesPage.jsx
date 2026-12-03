import { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Search, UserRoundCheck, UserRoundX, X } from 'lucide-react';

import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import GuideTable from '../components/GuideTable.jsx';

/* ------------------------------------------------------------------ */
/*  Mock data (no backend yet)                                         */
/* ------------------------------------------------------------------ */

const governorateLabels = {
    cairo: { ar: 'القاهرة', en: 'Cairo' },
    giza: { ar: 'الجيزة', en: 'Giza' },
    alexandria: { ar: 'الإسكندرية', en: 'Alexandria' },
    luxor: { ar: 'الأقصر', en: 'Luxor' },
    aswan: { ar: 'أسوان', en: 'Aswan' },
    'red-sea': { ar: 'البحر الأحمر', en: 'Red Sea' },
    'south-sinai': { ar: 'جنوب سيناء', en: 'South Sinai' },
    fayoum: { ar: 'الفيوم', en: 'Fayoum' },
};

const languageLabels = {
    ar: { ar: 'العربية', en: 'Arabic' },
    en: { ar: 'الإنجليزية', en: 'English' },
    fr: { ar: 'الفرنسية', en: 'French' },
    de: { ar: 'الألمانية', en: 'German' },
    es: { ar: 'الإسبانية', en: 'Spanish' },
    it: { ar: 'الإيطالية', en: 'Italian' },
    ru: { ar: 'الروسية', en: 'Russian' },
};

const initialGuides = [
    { id: 'g-001', name: 'Sarah Ahmed', nameAr: 'سارة أحمد', specialty: 'Ancient Egypt', specialtyAr: 'مصر القديمة', governorates: ['cairo', 'giza'], languages: ['ar', 'en', 'fr'], rating: 4.9, reviews: 320, status: 'approved' },
    { id: 'g-002', name: 'Mohamed Hassan', nameAr: 'محمد حسن', specialty: 'Tour Guide & Historian', specialtyAr: 'مرشد ومؤرخ', governorates: ['giza'], languages: ['ar', 'en', 'de'], rating: 4.8, reviews: 210, status: 'approved' },
    { id: 'g-003', name: 'Nour El Din', nameAr: 'نور الدين', specialty: 'Licensed Tour Guide', specialtyAr: 'مرشد سياحي مرخّص', governorates: ['luxor', 'aswan'], languages: ['ar', 'en', 'es'], rating: 4.8, reviews: 176, status: 'approved' },
    { id: 'g-004', name: 'Dina Mahmoud', nameAr: 'دينا محمود', specialty: 'Red Sea Diving & Beaches', specialtyAr: 'الغوص والشواطئ', governorates: ['red-sea', 'south-sinai'], languages: ['ar', 'en', 'it'], rating: 4.7, reviews: 128, status: 'approved' },
    { id: 'g-005', name: 'Tarek Ali', nameAr: 'طارق علي', specialty: 'Nile Cruises', specialtyAr: 'الرحلات النيلية', governorates: ['aswan', 'luxor'], languages: ['ar', 'en'], rating: 4.6, reviews: 110, status: 'approved' },
    { id: 'g-006', name: 'Laila Hossam', nameAr: 'ليلى حسام', specialty: 'Islamic Cairo', specialtyAr: 'القاهرة الإسلامية', governorates: ['cairo'], languages: ['ar', 'en', 'ru'], rating: 0, reviews: 0, status: 'pending' },
    { id: 'g-007', name: 'Youssef Adel', nameAr: 'يوسف عادل', specialty: 'Photography Tours', specialtyAr: 'جولات التصوير', governorates: ['alexandria', 'cairo', 'giza'], languages: ['ar', 'en', 'fr', 'de'], rating: 0, reviews: 0, status: 'pending' },
    { id: 'g-008', name: 'Hana Ibrahim', nameAr: 'هنا إبراهيم', specialty: 'Desert & Eco Tours', specialtyAr: 'رحلات الصحراء والبيئة', governorates: ['fayoum'], languages: ['ar', 'en'], rating: 0, reviews: 0, status: 'pending' },
    { id: 'g-009', name: 'Karim Fathy', nameAr: 'كريم فتحي', specialty: 'Alexandria Heritage', specialtyAr: 'تراث الإسكندرية', governorates: ['alexandria'], languages: ['ar', 'en', 'it'], rating: 3.9, reviews: 14, status: 'rejected' },
    { id: 'g-010', name: 'Mona Samir', nameAr: 'منى سمير', specialty: 'Family Trips', specialtyAr: 'رحلات العائلات', governorates: ['cairo', 'fayoum'], languages: ['ar', 'en', 'es'], rating: 0, reviews: 0, status: 'pending' },
];

const text = {
    en: {
        eyebrow: 'Admin Panel',
        title: 'Guide Management',
        subtitle: 'Review join requests and manage tour guides across Egypt.',
        pending: 'Pending Requests',
        approved: 'Approved',
        rejected: 'Rejected',
        search: 'Search by name or specialty...',
        allStatuses: 'All',
        allGovernorates: 'All governorates',
        allLanguages: 'All languages',
        showing: 'Showing',
        of: 'of',
        guides: 'guides',
        clear: 'Clear filters',
        acceptedToast: 'Guide accepted',
        rejectedToast: 'Guide rejected',
        dismiss: 'Dismiss',
    },
    ar: {
        eyebrow: 'لوحة الإدارة',
        title: 'إدارة المرشدين',
        subtitle: 'راجع طلبات الانضمام وأدر المرشدين السياحيين في مصر.',
        pending: 'طلبات قيد المراجعة',
        approved: 'مقبول',
        rejected: 'مرفوض',
        search: 'ابحث بالاسم أو التخصص...',
        allStatuses: 'الكل',
        allGovernorates: 'كل المحافظات',
        allLanguages: 'كل اللغات',
        showing: 'عرض',
        of: 'من',
        guides: 'مرشد',
        clear: 'مسح الفلاتر',
        acceptedToast: 'تم قبول المرشد',
        rejectedToast: 'تم رفض المرشد',
        dismiss: 'إغلاق',
    },
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function AdminGuidesPage() {
    const { language } = usePreferences();
    const tr = text[language] ?? text.en;

    const [guides, setGuides] = useState(initialGuides);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [governorateFilter, setGovernorateFilter] = useState('all');
    const [languageFilter, setLanguageFilter] = useState('all');
    const [toast, setToast] = useState('');

    useEffect(() => {
        if (!toast) return undefined;

        const timer = setTimeout(() => setToast(''), 2200);
        return () => clearTimeout(timer);
    }, [toast]);

    const counts = useMemo(
        () => ({
            all: guides.length,
            pending: guides.filter((guide) => guide.status === 'pending').length,
            approved: guides.filter((guide) => guide.status === 'approved').length,
            rejected: guides.filter((guide) => guide.status === 'rejected').length,
        }),
        [guides]
    );

    const filteredGuides = useMemo(() => {
        const query = search.trim().toLowerCase();

        return guides.filter((guide) => {
            const matchesSearch =
                !query ||
                [guide.name, guide.nameAr, guide.specialty, guide.specialtyAr].some((value) =>
                    value.toLowerCase().includes(query)
                );

            return (
                matchesSearch &&
                (statusFilter === 'all' || guide.status === statusFilter) &&
                (governorateFilter === 'all' || guide.governorates.includes(governorateFilter)) &&
                (languageFilter === 'all' || guide.languages.includes(languageFilter))
            );
        });
    }, [guides, search, statusFilter, governorateFilter, languageFilter]);

    const hasFilters =
        Boolean(search.trim()) || statusFilter !== 'all' || governorateFilter !== 'all' || languageFilter !== 'all';

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('all');
        setGovernorateFilter('all');
        setLanguageFilter('all');
    };

    const updateStatus = (id, status, message) => {
        setGuides((current) => current.map((guide) => (guide.id === id ? { ...guide, status } : guide)));
        setToast(message);
    };

    const stats = [
        { label: tr.pending, value: counts.pending, icon: Clock, tone: 'bg-amber-500/10 text-amber-600 dark:text-amber-300' },
        { label: tr.approved, value: counts.approved, icon: UserRoundCheck, tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300' },
        { label: tr.rejected, value: counts.rejected, icon: UserRoundX, tone: 'bg-rose-500/10 text-rose-600 dark:text-rose-300' },
    ];

    const statusTabs = [
        { id: 'all', label: tr.allStatuses, count: counts.all },
        { id: 'pending', label: tr.pending, count: counts.pending },
        { id: 'approved', label: tr.approved, count: counts.approved },
        { id: 'rejected', label: tr.rejected, count: counts.rejected },
    ];

    const selectClass =
        'h-12 rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-4 text-sm font-medium text-[var(--wasla-text)] outline-none transition focus:border-[#F47C36]';

    return (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            {/* Header */}
            <header>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F47C36]">{tr.eyebrow}</p>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">{tr.title}</h1>
                <p className="mt-2 max-w-2xl text-[var(--wasla-muted)]">{tr.subtitle}</p>
            </header>

            {/* Stats */}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {stats.map(({ label, value, icon: Icon, tone }) => (
                    <div
                        key={label}
                        className="flex items-center gap-4 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5"
                    >
                        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                            <Icon size={22} />
                        </span>
                        <div>
                            <p className="text-3xl font-extrabold leading-none">{value}</p>
                            <p className="mt-1.5 text-sm text-[var(--wasla-muted)]">{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Status tabs */}
            <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
                {statusTabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        aria-pressed={statusFilter === tab.id}
                        className={`inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                            statusFilter === tab.id
                                ? 'bg-[var(--wasla-primary)] text-white shadow-md'
                                : 'border border-[var(--wasla-border)] bg-[var(--wasla-surface)] text-[var(--wasla-muted)] hover:text-[var(--wasla-text)]'
                        }`}
                    >
                        {tab.label}
                        <span
                            className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                                statusFilter === tab.id ? 'bg-white/20' : 'bg-[var(--wasla-background)]'
                            }`}
                        >
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* Toolbar */}
            <div className="mt-4 grid gap-3 md:grid-cols-[1fr_210px_190px]">
                <div className="relative">
                    <Search
                        size={18}
                        className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-[var(--wasla-muted)] start-4"
                    />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={tr.search}
                        className="h-12 w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] text-sm text-[var(--wasla-text)] outline-none transition placeholder:text-[var(--wasla-muted)] focus:border-[#F47C36] ps-11 pe-4"
                    />
                </div>

                <select
                    value={governorateFilter}
                    onChange={(event) => setGovernorateFilter(event.target.value)}
                    className={selectClass}
                >
                    <option value="all">{tr.allGovernorates}</option>
                    {Object.entries(governorateLabels).map(([value, label]) => (
                        <option key={value} value={value}>{label[language]}</option>
                    ))}
                </select>

                <select
                    value={languageFilter}
                    onChange={(event) => setLanguageFilter(event.target.value)}
                    className={selectClass}
                >
                    <option value="all">{tr.allLanguages}</option>
                    {Object.entries(languageLabels).map(([value, label]) => (
                        <option key={value} value={value}>{label[language]}</option>
                    ))}
                </select>
            </div>

            {/* Result count */}
            <div className="mb-4 mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--wasla-muted)]">
                <p>
                    {tr.showing} <strong className="text-[var(--wasla-text)]">{filteredGuides.length}</strong> {tr.of}{' '}
                    <strong className="text-[var(--wasla-text)]">{guides.length}</strong> {tr.guides}
                </p>

                {hasFilters && (
                    <button type="button" onClick={clearFilters} className="font-bold text-[#F47C36] hover:underline">
                        {tr.clear}
                    </button>
                )}
            </div>

            <GuideTable
                guides={filteredGuides}
                governorateLabels={governorateLabels}
                languageLabels={languageLabels}
                onAccept={(id) => updateStatus(id, 'approved', tr.acceptedToast)}
                onReject={(id) => updateStatus(id, 'rejected', tr.rejectedToast)}
                onClear={clearFilters}
                hasFilters={hasFilters}
            />

            {/* Toast */}
            {toast && (
                <div
                    role="status"
                    className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[var(--wasla-primary-dark)] px-5 py-3 text-sm font-semibold text-white shadow-2xl"
                >
                    <Check size={16} className="text-[#F47C36]" />
                    {toast}
                    <button type="button" aria-label={tr.dismiss} onClick={() => setToast('')} className="ms-1 opacity-70 hover:opacity-100">
                        <X size={14} />
                    </button>
                </div>
            )}
        </section>
    );
}

export default AdminGuidesPage;
