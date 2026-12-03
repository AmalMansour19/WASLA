import { Check, Languages, MapPin, SearchX, Star, X } from 'lucide-react';

import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';

const text = {
    en: {
        guide: 'Guide',
        specialty: 'Specialty',
        governorates: 'Governorates',
        languages: 'Languages',
        rating: 'Rating',
        status: 'Status',
        actions: 'Actions',
        statuses: { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' },
        accept: 'Accept',
        reject: 'Reject',
        reviews: 'reviews',
        noRating: 'No ratings yet',
        emptyTitle: 'No guides found',
        emptyText: 'Try another search term or change the filters.',
        clear: 'Clear filters',
    },
    ar: {
        guide: 'المرشد',
        specialty: 'التخصص',
        governorates: 'المحافظات',
        languages: 'اللغات',
        rating: 'التقييم',
        status: 'الحالة',
        actions: 'الإجراءات',
        statuses: { pending: 'قيد المراجعة', approved: 'مقبول', rejected: 'مرفوض' },
        accept: 'قبول',
        reject: 'رفض',
        reviews: 'تقييم',
        noRating: 'لا توجد تقييمات بعد',
        emptyTitle: 'لا يوجد مرشدون',
        emptyText: 'جرّب كلمة بحث أخرى أو غيّر الفلاتر.',
        clear: 'مسح الفلاتر',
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

const getInitials = (name = '') =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();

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

function Actions({ guide, tr, onAccept, onReject }) {
    return (
        <div className="flex flex-wrap gap-2">
            {guide.status !== 'approved' && (
                <button
                    type="button"
                    onClick={() => onAccept(guide.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                    <Check size={15} />
                    {tr.accept}
                </button>
            )}

            {guide.status !== 'rejected' && (
                <button
                    type="button"
                    onClick={() => onReject(guide.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 px-3.5 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-300"
                >
                    <X size={15} />
                    {tr.reject}
                </button>
            )}
        </div>
    );
}

function Avatar({ name }) {
    return (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F47C36]/10 text-sm font-extrabold text-[#D96322] dark:text-[#F89A63]">
            {getInitials(name)}
        </span>
    );
}

function GuideTable({ guides, governorateLabels, languageLabels, onAccept, onReject, onClear, hasFilters }) {
    const { language } = usePreferences();
    const tr = text[language] ?? text.en;
    const isArabic = language === 'ar';

    const getName = (guide) => (isArabic ? guide.nameAr : guide.name);
    const getSpecialty = (guide) => (isArabic ? guide.specialtyAr : guide.specialty);
    const getGovernorates = (guide) => guide.governorates.map((key) => governorateLabels[key]?.[language] ?? key);
    const getLanguages = (guide) => guide.languages.map((key) => languageLabels[key]?.[language] ?? key);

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
                            <tr key={guide.id} className="transition hover:bg-[var(--wasla-background)]/60">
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
                                    <Actions guide={guide} tr={tr} onAccept={onAccept} onReject={onReject} />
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
                        className="flex flex-col rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5"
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
                            <Actions guide={guide} tr={tr} onAccept={onAccept} onReject={onReject} />
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
}

export default GuideTable;
