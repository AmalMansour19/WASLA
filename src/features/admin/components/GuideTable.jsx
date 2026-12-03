import { useEffect, useRef, useState } from 'react';
import {
    CalendarDays,
    Check,
    Eye,
    Languages,
    MapPin,
    Map as MapIcon,
    SearchX,
    Star,
    X,
} from 'lucide-react';

import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';

/* ------------------------------------------------------------------ */
/*  Text                                                               */
/* ------------------------------------------------------------------ */

const text = {
    en: {
        guide: 'Guide',
        governorates: 'Governorates',
        languages: 'Languages',
        rating: 'Rating',
        status: 'Status',
        actions: 'Actions',
        statuses: { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' },
        accept: 'Accept',
        reject: 'Reject',
        details: 'Details',
        close: 'Close',
        cancel: 'Cancel',
        reviews: 'reviews',
        noRating: 'No ratings yet',
        emptyTitle: 'No guides found',
        emptyText: 'Try another search term or change the filters.',
        clear: 'Clear filters',
        guideDetails: 'Guide details',
        about: 'About',
        joined: 'Applied on',
        tours: 'Tours',
        rejectionReason: 'Rejection reason',
        rejectTitle: 'Reject this request?',
        rejectText: 'Write a short reason so the guide knows what to fix.',
        reasonLabel: 'Reason',
        reasonPlaceholder: 'e.g. License number is missing...',
        reasonRequired: 'Please write a reason first.',
        rejectAction: 'Reject request',
    },
    ar: {
        guide: 'المرشد',
        governorates: 'المحافظات',
        languages: 'اللغات',
        rating: 'التقييم',
        status: 'الحالة',
        actions: 'الإجراءات',
        statuses: { pending: 'قيد المراجعة', approved: 'مقبول', rejected: 'مرفوض' },
        accept: 'قبول',
        reject: 'رفض',
        details: 'التفاصيل',
        close: 'إغلاق',
        cancel: 'إلغاء',
        reviews: 'تقييم',
        noRating: 'لا توجد تقييمات بعد',
        emptyTitle: 'لا يوجد مرشدون',
        emptyText: 'جرّب كلمة بحث أخرى أو غيّر الفلاتر.',
        clear: 'مسح الفلاتر',
        guideDetails: 'تفاصيل المرشد',
        about: 'نبذة',
        joined: 'تاريخ التقديم',
        tours: 'الجولات',
        rejectionReason: 'سبب الرفض',
        rejectTitle: 'رفض هذا الطلب؟',
        rejectText: 'اكتب سببًا مختصرًا ليعرف المرشد ما يجب تعديله.',
        reasonLabel: 'السبب',
        reasonPlaceholder: 'مثال: رقم الترخيص غير موجود...',
        reasonRequired: 'اكتب السبب أولًا.',
        rejectAction: 'رفض الطلب',
    },
};

const statusStyles = {
    pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
    approved: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    rejected: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
};

const dotStyles = {
    pending: 'bg-amber-500',
    approved: 'bg-emerald-500',
    rejected: 'bg-rose-500',
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const getInitials = (name = '') =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();

function useFormatDate() {
    const { language } = usePreferences();

    return (value) =>
        value
            ? new Date(value).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
              })
            : '—';
}

// Esc closes, page scroll is locked while a dialog is open
function useModal(onClose) {
    const closeRef = useRef(null);

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };

        window.addEventListener('keydown', onKeyDown);
        document.body.style.overflow = 'hidden';
        closeRef.current?.focus();

        return () => {
            window.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = '';
        };
    }, [onClose]);

    return closeRef;
}

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */

function Badge({ className, children }) {
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${className}`}>
            {children}
        </span>
    );
}

function Chips({ items, icon: Icon, max = 2 }) {
    const visible = items.slice(0, max);
    const hidden = items.length - visible.length;

    return (
        <div className="flex flex-wrap gap-1.5">
            {visible.map((item) => (
                <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--wasla-background)] px-2.5 py-1 text-xs font-medium"
                >
                    <Icon size={12} className="text-[#F47C36]" />
                    {item}
                </span>
            ))}

            {hidden > 0 && (
                <span
                    title={items.slice(max).join('، ')}
                    className="rounded-lg bg-[var(--wasla-background)] px-2.5 py-1 text-xs font-bold text-[var(--wasla-muted)]"
                >
                    +{hidden}
                </span>
            )}
        </div>
    );
}

function Rating({ guide, tr }) {
    if (!guide.reviews) {
        return <span className="text-xs text-[var(--wasla-muted)]">{tr.noRating}</span>;
    }

    return (
        <span className="inline-flex items-center gap-1.5 font-bold">
            <Star size={15} className="fill-[#F47C36] text-[#F47C36]" />
            {guide.rating.toFixed(1)}
            <span className="text-xs font-normal text-[var(--wasla-muted)]">
                ({guide.reviews} {tr.reviews})
            </span>
        </span>
    );
}

function Avatar({ name, size = 'h-11 w-11 text-sm' }) {
    return (
        <span
            className={`flex shrink-0 items-center justify-center rounded-full bg-[#F47C36]/10 font-extrabold text-[#D96322] dark:text-[#F89A63] ${size}`}
        >
            {getInitials(name)}
        </span>
    );
}

// stop = true inside table rows so the row click does not also fire
function Actions({ guide, tr, onAccept, onReject, onSelect, full }) {
    const click = (handler) => (event) => {
        event.stopPropagation();
        handler(guide.id);
    };

    return (
        <div className={`flex flex-wrap items-center gap-2 ${full ? 'flex-col [&>button]:w-full' : ''}`}>
            {onSelect && (
                <button
                    type="button"
                    onClick={click(onSelect)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--wasla-border)] px-3.5 py-2 text-sm font-semibold transition hover:border-[#F47C36] hover:text-[#F47C36]"
                >
                    <Eye size={15} />
                    {tr.details}
                </button>
            )}

            {guide.status !== 'approved' && (
                <button
                    type="button"
                    onClick={click(onAccept)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700 ${
                        full ? 'py-3' : 'py-2'
                    }`}
                >
                    <Check size={15} />
                    {tr.accept}
                </button>
            )}

            {guide.status !== 'rejected' && (
                <button
                    type="button"
                    onClick={click(onReject)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 px-3.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-300 ${
                        full ? 'py-3' : 'py-2'
                    }`}
                >
                    <X size={15} />
                    {tr.reject}
                </button>
            )}
        </div>
    );
}

function Bone({ className = '' }) {
    return <div className={`animate-pulse rounded-lg bg-[var(--wasla-border)] ${className}`} />;
}

function Skeleton() {
    const rows = Array.from({ length: 6 });

    return (
        <div aria-busy="true">
            {/* Desktop */}
            <div className="hidden overflow-hidden rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] lg:block">
                <div className="h-12 bg-[var(--wasla-background)]" />
                <div className="divide-y divide-[var(--wasla-border)]">
                    {rows.map((_, index) => (
                        <div key={index} className="flex items-center gap-5 px-5 py-4">
                            <Bone className="h-11 w-11 shrink-0 !rounded-full" />
                            <div className="w-44 space-y-2">
                                <Bone className="h-4 w-32" />
                                <Bone className="h-3 w-40" />
                            </div>
                            <Bone className="h-6 w-28" />
                            <Bone className="h-6 w-32" />
                            <Bone className="h-4 w-24" />
                            <Bone className="h-6 w-20 !rounded-full" />
                            <Bone className="ms-auto h-9 w-40 !rounded-xl" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Mobile + tablet */}
            <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
                {rows.slice(0, 4).map((_, index) => (
                    <div
                        key={index}
                        className="space-y-4 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5"
                    >
                        <div className="flex items-center gap-3">
                            <Bone className="h-11 w-11 !rounded-full" />
                            <div className="flex-1 space-y-2">
                                <Bone className="h-4 w-32" />
                                <Bone className="h-3 w-24" />
                            </div>
                        </div>
                        <Bone className="h-6 w-40" />
                        <Bone className="h-6 w-32" />
                        <Bone className="h-10 w-full !rounded-xl" />
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Details panel (opens when a row is clicked)                        */
/* ------------------------------------------------------------------ */

export function GuideDetailsPanel({ guide, governorateLabels, languageLabels, onClose, onAccept, onReject }) {
    const { language } = usePreferences();
    const tr = text[language] ?? text.en;
    const formatDate = useFormatDate();
    const closeRef = useModal(onClose);
    const isArabic = language === 'ar';

    const name = isArabic ? guide.nameAr : guide.name;
    const specialty = isArabic ? guide.specialtyAr : guide.specialty;
    const bio = isArabic ? guide.bioAr : guide.bio;
    const governorates = guide.governorates.map((key) => governorateLabels[key]?.[language] ?? key);
    const languages = guide.languages.map((key) => languageLabels[key]?.[language] ?? key);

    const numbers = [
        { label: tr.rating, value: guide.reviews ? guide.rating.toFixed(1) : '—', icon: Star },
        { label: tr.reviews, value: guide.reviews, icon: Check },
        { label: tr.tours, value: guide.tours, icon: MapIcon },
    ];

    return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={onClose}>
            <aside
                role="dialog"
                aria-modal="true"
                aria-label={tr.guideDetails}
                onClick={(event) => event.stopPropagation()}
                className="wasla-admin-slide absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-[var(--wasla-surface)] shadow-2xl"
            >
                <div className="flex items-center justify-between border-b border-[var(--wasla-border)] px-6 py-4">
                    <h2 className="font-extrabold">{tr.guideDetails}</h2>
                    <button
                        ref={closeRef}
                        type="button"
                        onClick={onClose}
                        aria-label={tr.close}
                        className="rounded-full p-2 text-[var(--wasla-muted)] transition hover:bg-[var(--wasla-background)]"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 space-y-6 overflow-y-auto p-6">
                    <div className="flex flex-col items-center text-center">
                        <Avatar name={guide.name} size="h-20 w-20 text-2xl" />
                        <h3 className="mt-4 text-2xl font-extrabold">{name}</h3>
                        <p className="mt-1 text-[var(--wasla-muted)]">{specialty}</p>
                        <div className="mt-3">
                            <Badge className={statusStyles[guide.status]}>
                                <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[guide.status]}`} />
                                {tr.statuses[guide.status]}
                            </Badge>
                        </div>
                    </div>

                    {guide.status === 'rejected' && guide.rejectionReason && (
                        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
                            <p className="text-xs font-bold uppercase tracking-wide text-rose-600 dark:text-rose-300">
                                {tr.rejectionReason}
                            </p>
                            <p className="mt-1.5 text-sm leading-6">{guide.rejectionReason}</p>
                        </div>
                    )}

                    <dl className="grid grid-cols-3 divide-x divide-[var(--wasla-border)] rounded-2xl border border-[var(--wasla-border)] rtl:divide-x-reverse">
                        {numbers.map(({ label, value }) => (
                            <div key={label} className="px-3 py-4 text-center">
                                <dd className="text-xl font-extrabold">{value}</dd>
                                <dt className="mt-1 text-xs text-[var(--wasla-muted)]">{label}</dt>
                            </div>
                        ))}
                    </dl>

                    <section>
                        <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--wasla-muted)]">{tr.about}</h4>
                        <p className="mt-2 leading-7">{bio}</p>
                    </section>

                    <section>
                        <h4 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--wasla-muted)]">
                            {tr.governorates}
                        </h4>
                        <Chips items={governorates} icon={MapPin} max={10} />
                    </section>

                    <section>
                        <h4 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--wasla-muted)]">
                            {tr.languages}
                        </h4>
                        <Chips items={languages} icon={Languages} max={10} />
                    </section>

                    <p className="flex items-center gap-2 text-sm text-[var(--wasla-muted)]">
                        <CalendarDays size={16} className="text-[#F47C36]" />
                        {tr.joined}: <strong className="text-[var(--wasla-text)]">{formatDate(guide.joinedAt)}</strong>
                    </p>
                </div>

                <div className="border-t border-[var(--wasla-border)] p-6">
                    <Actions guide={guide} tr={tr} onAccept={onAccept} onReject={onReject} full />
                </div>
            </aside>

            <style>{`
                @keyframes wasla-admin-slide { from { transform: translateX(40px); opacity: 0; } to { transform: none; opacity: 1; } }
                @keyframes wasla-admin-slide-rtl { from { transform: translateX(-40px); opacity: 0; } to { transform: none; opacity: 1; } }
                @keyframes wasla-admin-pop { from { transform: scale(.94); opacity: 0; } to { transform: none; opacity: 1; } }
                .wasla-admin-slide { animation: wasla-admin-slide .25s ease-out both; }
                html[dir='rtl'] .wasla-admin-slide { animation-name: wasla-admin-slide-rtl; }
                .wasla-admin-pop { animation: wasla-admin-pop .2s ease-out both; }
                @media (prefers-reduced-motion: reduce) {
                    .wasla-admin-slide, .wasla-admin-pop { animation: none; }
                }
            `}</style>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Reject dialog (asks for a reason)                                  */
/* ------------------------------------------------------------------ */

export function RejectGuideDialog({ guide, onCancel, onConfirm }) {
    const { language } = usePreferences();
    const tr = text[language] ?? text.en;
    const closeRef = useModal(onCancel);

    const [reason, setReason] = useState('');
    const [showError, setShowError] = useState(false);

    const name = language === 'ar' ? guide.nameAr : guide.name;

    const submit = () => {
        if (!reason.trim()) {
            setShowError(true);
            return;
        }

        onConfirm(reason.trim());
    };

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
            onClick={onCancel}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-label={tr.rejectTitle}
                onClick={(event) => event.stopPropagation()}
                className="wasla-admin-pop w-full max-w-md overflow-hidden rounded-3xl bg-[var(--wasla-surface)] shadow-2xl"
            >
                <div className="h-1.5 bg-gradient-to-r from-rose-500 to-[#F47C36]" />

                <div className="p-8">
                    <div className="text-center">
                        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300">
                            <X size={28} />
                        </span>
                        <h2 className="mt-5 text-xl font-extrabold">{tr.rejectTitle}</h2>
                        <p className="mt-2 text-sm leading-6 text-[var(--wasla-muted)]">
                            <strong className="text-[var(--wasla-text)]">{name}</strong> · {tr.rejectText}
                        </p>
                    </div>

                    <label htmlFor="reject-reason" className="mt-6 block text-sm font-bold">
                        {tr.reasonLabel}
                    </label>
                    <textarea
                        id="reject-reason"
                        rows={4}
                        value={reason}
                        onChange={(event) => {
                            setReason(event.target.value);
                            setShowError(false);
                        }}
                        placeholder={tr.reasonPlaceholder}
                        className={`mt-2 w-full resize-none rounded-xl border bg-[var(--wasla-background)] p-3 text-sm text-[var(--wasla-text)] outline-none transition placeholder:text-[var(--wasla-muted)] focus:border-[#F47C36] ${
                            showError ? 'border-rose-500' : 'border-[var(--wasla-border)]'
                        }`}
                    />
                    {showError && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-300">{tr.reasonRequired}</p>}

                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <button
                            ref={closeRef}
                            type="button"
                            onClick={onCancel}
                            className="rounded-xl border border-[var(--wasla-border)] px-4 py-3 font-semibold transition hover:bg-[var(--wasla-background)]"
                        >
                            {tr.cancel}
                        </button>
                        <button
                            type="button"
                            onClick={submit}
                            className="rounded-xl bg-rose-600 px-4 py-3 font-bold text-white transition hover:bg-rose-700"
                        >
                            {tr.rejectAction}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Table                                                              */
/* ------------------------------------------------------------------ */

function GuideTable({
    guides,
    loading,
    governorateLabels,
    languageLabels,
    onAccept,
    onReject,
    onSelect,
    onClear,
    hasFilters,
}) {
    const { language } = usePreferences();
    const tr = text[language] ?? text.en;
    const isArabic = language === 'ar';

    const getName = (guide) => (isArabic ? guide.nameAr : guide.name);
    const getSpecialty = (guide) => (isArabic ? guide.specialtyAr : guide.specialty);
    const getGovernorates = (guide) => guide.governorates.map((key) => governorateLabels[key]?.[language] ?? key);
    const getLanguages = (guide) => guide.languages.map((key) => languageLabels[key]?.[language] ?? key);

    if (loading) return <Skeleton />;

    if (guides.length === 0) {
        return (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-6 py-16 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F47C36]/10 text-[#F47C36]">
                    <SearchX size={30} />
                </span>
                <h2 className="mt-5 text-xl font-bold">{tr.emptyTitle}</h2>
                <p className="mt-2 text-sm text-[var(--wasla-muted)]">{tr.emptyText}</p>

                {hasFilters && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="mt-6 rounded-xl bg-[var(--wasla-primary)] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--wasla-primary-dark)]"
                    >
                        {tr.clear}
                    </button>
                )}
            </div>
        );
    }

    return (
        <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] lg:block">
                <table className="w-full text-sm">
                    <thead className="bg-[var(--wasla-background)] text-xs uppercase tracking-wider text-[var(--wasla-muted)]">
                        <tr>
                            <th className="px-5 py-4 text-start font-bold">{tr.guide}</th>
                            <th className="px-5 py-4 text-start font-bold">{tr.governorates}</th>
                            <th className="px-5 py-4 text-start font-bold">{tr.languages}</th>
                            <th className="px-5 py-4 text-start font-bold">{tr.rating}</th>
                            <th className="px-5 py-4 text-start font-bold">{tr.status}</th>
                            <th className="px-5 py-4 text-start font-bold">{tr.actions}</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[var(--wasla-border)]">
                        {guides.map((guide) => (
                            <tr
                                key={guide.id}
                                onClick={() => onSelect(guide.id)}
                                className="cursor-pointer transition hover:bg-[var(--wasla-background)]/60"
                            >
                                <td className="px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <Avatar name={guide.name} />
                                        <div className="min-w-0">
                                            <p className="font-bold">{getName(guide)}</p>
                                            <p className="mt-0.5 text-[var(--wasla-muted)]">{getSpecialty(guide)}</p>
                                        </div>
                                    </div>
                                </td>

                                <td className="px-5 py-4">
                                    <Chips items={getGovernorates(guide)} icon={MapPin} />
                                </td>

                                <td className="px-5 py-4">
                                    <Chips items={getLanguages(guide)} icon={Languages} max={3} />
                                </td>

                                <td className="px-5 py-4">
                                    <Rating guide={guide} tr={tr} />
                                </td>

                                <td className="px-5 py-4">
                                    <Badge className={statusStyles[guide.status]}>
                                        <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[guide.status]}`} />
                                        {tr.statuses[guide.status]}
                                    </Badge>
                                </td>

                                <td className="px-5 py-4">
                                    <Actions
                                        guide={guide}
                                        tr={tr}
                                        onAccept={onAccept}
                                        onReject={onReject}
                                        onSelect={onSelect}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile + tablet cards */}
            <ul className="grid gap-4 sm:grid-cols-2 lg:hidden">
                {guides.map((guide) => (
                    <li
                        key={guide.id}
                        onClick={() => onSelect(guide.id)}
                        className="flex cursor-pointer flex-col rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <Avatar name={guide.name} />
                                <div className="min-w-0">
                                    <p className="truncate font-bold">{getName(guide)}</p>
                                    <p className="truncate text-sm text-[var(--wasla-muted)]">{getSpecialty(guide)}</p>
                                </div>
                            </div>

                            <Badge className={`shrink-0 ${statusStyles[guide.status]}`}>
                                <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[guide.status]}`} />
                                {tr.statuses[guide.status]}
                            </Badge>
                        </div>

                        <dl className="mt-4 space-y-3 text-sm">
                            <div>
                                <dt className="mb-1.5 text-xs text-[var(--wasla-muted)]">{tr.governorates}</dt>
                                <dd><Chips items={getGovernorates(guide)} icon={MapPin} max={3} /></dd>
                            </div>
                            <div>
                                <dt className="mb-1.5 text-xs text-[var(--wasla-muted)]">{tr.languages}</dt>
                                <dd><Chips items={getLanguages(guide)} icon={Languages} max={4} /></dd>
                            </div>
                            <div>
                                <dt className="mb-1.5 text-xs text-[var(--wasla-muted)]">{tr.rating}</dt>
                                <dd><Rating guide={guide} tr={tr} /></dd>
                            </div>
                        </dl>

                        <div className="mt-auto border-t border-[var(--wasla-border)] pt-4 mt-4">
                            <Actions
                                guide={guide}
                                tr={tr}
                                onAccept={onAccept}
                                onReject={onReject}
                                onSelect={onSelect}
                            />
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
}

export default GuideTable;
