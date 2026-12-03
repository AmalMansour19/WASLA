import { useEffect, useRef } from 'react';
import {
    Ban,
    CalendarDays,
    Clock,
    Eye,
    Mail,
    SearchX,
    ShieldCheck,
    UserCheck,
    X,
} from 'lucide-react';

import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';

/* ------------------------------------------------------------------ */
/*  Text                                                               */
/* ------------------------------------------------------------------ */

const text = {
    en: {
        user: 'User',
        role: 'Account Type',
        status: 'Status',
        actions: 'Actions',
        roles: { tourist: 'Tourist', guide: 'Tour Guide', admin: 'Admin' },
        statuses: { active: 'Active', disabled: 'Disabled' },
        disable: 'Disable',
        enable: 'Enable',
        details: 'Details',
        close: 'Close',
        cancel: 'Cancel',
        protectedAdmin: 'Admin accounts cannot be disabled',
        emptyTitle: 'No users found',
        emptyText: 'Try another search term or change the filters.',
        clear: 'Clear filters',
        accountDetails: 'Account details',
        email: 'Email',
        joined: 'Joined',
        lastActive: 'Last active',
        bookings: 'Bookings',
        confirmTitle: 'Disable this account?',
        confirmText: "can't log in until you enable the account again.",
        confirmAction: 'Yes, disable',
    },
    ar: {
        user: 'المستخدم',
        role: 'نوع الحساب',
        status: 'الحالة',
        actions: 'الإجراءات',
        roles: { tourist: 'سائح', guide: 'مرشد سياحي', admin: 'مدير النظام' },
        statuses: { active: 'نشط', disabled: 'معطّل' },
        disable: 'تعطيل',
        enable: 'تفعيل',
        details: 'التفاصيل',
        close: 'إغلاق',
        cancel: 'إلغاء',
        protectedAdmin: 'لا يمكن تعطيل حسابات المدير',
        emptyTitle: 'لا يوجد مستخدمون',
        emptyText: 'جرّب كلمة بحث أخرى أو غيّر الفلاتر.',
        clear: 'مسح الفلاتر',
        accountDetails: 'تفاصيل الحساب',
        email: 'البريد الإلكتروني',
        joined: 'تاريخ التسجيل',
        lastActive: 'آخر نشاط',
        bookings: 'الحجوزات',
        confirmTitle: 'تعطيل هذا الحساب؟',
        confirmText: 'لن يتمكن من تسجيل الدخول حتى تفعّل حسابه مرة أخرى.',
        confirmAction: 'نعم، عطّل',
    },
};

const roleStyles = {
    tourist: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    guide: 'bg-[#F47C36]/10 text-[#D96322] dark:text-[#F89A63]',
    admin: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
};

const statusStyles = {
    active: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    disabled: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
};

const dotStyles = {
    active: 'bg-emerald-500',
    disabled: 'bg-rose-500',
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

function Avatar({ name, role, size = 'h-11 w-11 text-sm' }) {
    return (
        <span
            className={`flex shrink-0 items-center justify-center rounded-full font-extrabold ${size} ${roleStyles[role]}`}
        >
            {getInitials(name)}
        </span>
    );
}

function ToggleButton({ user, tr, onToggleStatus, full }) {
    if (user.role === 'admin') {
        return (
            <span
                title={tr.protectedAdmin}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--wasla-muted)]"
            >
                <ShieldCheck size={15} />
                {tr.protectedAdmin}
            </span>
        );
    }

    const isActive = user.status === 'active';

    return (
        <button
            type="button"
            onClick={(event) => {
                event.stopPropagation();
                onToggleStatus(user);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                full ? 'w-full py-3' : ''
            } ${
                isActive
                    ? 'border-rose-500/30 text-rose-600 hover:bg-rose-500/10 dark:text-rose-300'
                    : 'border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-300'
            }`}
        >
            {isActive ? <Ban size={15} /> : <UserCheck size={15} />}
            {isActive ? tr.disable : tr.enable}
        </button>
    );
}

function DetailsButton({ user, tr, onSelect }) {
    return (
        <button
            type="button"
            onClick={(event) => {
                event.stopPropagation();
                onSelect(user.id);
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--wasla-border)] px-3.5 py-2 text-sm font-semibold transition hover:border-[#F47C36] hover:text-[#F47C36]"
        >
            <Eye size={15} />
            {tr.details}
        </button>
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
            <div className="hidden overflow-hidden rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] md:block">
                <div className="h-12 bg-[var(--wasla-background)]" />
                <div className="divide-y divide-[var(--wasla-border)]">
                    {rows.map((_, index) => (
                        <div key={index} className="flex items-center gap-6 px-6 py-4">
                            <Bone className="h-11 w-11 !rounded-full" />
                            <div className="flex-1 space-y-2">
                                <Bone className="h-4 w-40" />
                                <Bone className="h-3 w-56" />
                            </div>
                            <Bone className="h-6 w-24 !rounded-full" />
                            <Bone className="h-6 w-20 !rounded-full" />
                            <Bone className="h-9 w-28 !rounded-xl" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Mobile */}
            <div className="space-y-3 md:hidden">
                {rows.slice(0, 4).map((_, index) => (
                    <div
                        key={index}
                        className="space-y-4 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-4"
                    >
                        <div className="flex items-center gap-3">
                            <Bone className="h-11 w-11 !rounded-full" />
                            <div className="flex-1 space-y-2">
                                <Bone className="h-4 w-32" />
                                <Bone className="h-3 w-44" />
                            </div>
                        </div>
                        <Bone className="h-6 w-40 !rounded-full" />
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Details panel (opens when a row is clicked)                        */
/* ------------------------------------------------------------------ */

export function UserDetailsPanel({ user, onClose, onToggleStatus }) {
    const { language } = usePreferences();
    const tr = text[language] ?? text.en;
    const formatDate = useFormatDate();
    const closeRef = useModal(onClose);

    const name = language === 'ar' ? user.nameAr : user.name;

    const rows = [
        { icon: Mail, label: tr.email, value: user.email, ltr: true },
        { icon: CalendarDays, label: tr.joined, value: formatDate(user.joinedAt) },
        { icon: Clock, label: tr.lastActive, value: formatDate(user.lastActive) },
        { icon: CalendarDays, label: tr.bookings, value: user.bookings },
    ];

    return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={onClose}>
            <aside
                role="dialog"
                aria-modal="true"
                aria-label={tr.accountDetails}
                onClick={(event) => event.stopPropagation()}
                className="wasla-admin-slide absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-[var(--wasla-surface)] shadow-2xl"
            >
                <div className="flex items-center justify-between border-b border-[var(--wasla-border)] px-6 py-4">
                    <h2 className="font-extrabold">{tr.accountDetails}</h2>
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

                <div className="flex-1 overflow-y-auto p-6">
                    <div className="flex flex-col items-center text-center">
                        <Avatar name={user.name} role={user.role} size="h-20 w-20 text-2xl" />
                        <h3 className="mt-4 text-2xl font-extrabold">{name}</h3>
                        <div className="mt-3 flex flex-wrap justify-center gap-2">
                            <Badge className={roleStyles[user.role]}>{tr.roles[user.role]}</Badge>
                            <Badge className={statusStyles[user.status]}>
                                <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[user.status]}`} />
                                {tr.statuses[user.status]}
                            </Badge>
                        </div>
                    </div>

                    <dl className="mt-8 divide-y divide-[var(--wasla-border)] rounded-2xl border border-[var(--wasla-border)]">
                        {rows.map(({ icon: Icon, label, value, ltr }) => (
                            <div key={label} className="flex items-center gap-3 px-4 py-3.5">
                                <Icon size={17} className="shrink-0 text-[#F47C36]" />
                                <dt className="text-sm text-[var(--wasla-muted)]">{label}</dt>
                                <dd dir={ltr ? 'ltr' : undefined} className="ms-auto truncate text-sm font-bold">
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>

                <div className="border-t border-[var(--wasla-border)] p-6">
                    <ToggleButton user={user} tr={tr} onToggleStatus={onToggleStatus} full />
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
/*  Confirm dialog (before disabling an account)                       */
/* ------------------------------------------------------------------ */

export function DisableUserDialog({ user, onCancel, onConfirm }) {
    const { language } = usePreferences();
    const tr = text[language] ?? text.en;
    const closeRef = useModal(onCancel);

    const name = language === 'ar' ? user.nameAr : user.name;

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
            onClick={onCancel}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-label={tr.confirmTitle}
                onClick={(event) => event.stopPropagation()}
                className="wasla-admin-pop w-full max-w-sm overflow-hidden rounded-3xl bg-[var(--wasla-surface)] text-center shadow-2xl"
            >
                <div className="h-1.5 bg-gradient-to-r from-rose-500 to-[#F47C36]" />

                <div className="p-8">
                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300">
                        <Ban size={28} />
                    </span>

                    <h2 className="mt-5 text-xl font-extrabold">{tr.confirmTitle}</h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--wasla-muted)]">
                        <strong className="text-[var(--wasla-text)]">{name}</strong> {tr.confirmText}
                    </p>

                    <div className="mt-7 grid grid-cols-2 gap-3">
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
                            onClick={onConfirm}
                            className="rounded-xl bg-rose-600 px-4 py-3 font-bold text-white transition hover:bg-rose-700"
                        >
                            {tr.confirmAction}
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

function UserTable({ users, loading, onToggleStatus, onSelect, onClear, hasFilters }) {
    const { language } = usePreferences();
    const tr = text[language] ?? text.en;

    const getName = (user) => (language === 'ar' ? user.nameAr : user.name);

    if (loading) return <Skeleton />;

    if (users.length === 0) {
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
            <div className="hidden overflow-hidden rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] md:block">
                <table className="w-full text-sm">
                    <thead className="bg-[var(--wasla-background)] text-xs uppercase tracking-wider text-[var(--wasla-muted)]">
                        <tr>
                            <th className="px-6 py-4 text-start font-bold">{tr.user}</th>
                            <th className="px-6 py-4 text-start font-bold">{tr.role}</th>
                            <th className="px-6 py-4 text-start font-bold">{tr.status}</th>
                            <th className="px-6 py-4 text-start font-bold">{tr.actions}</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[var(--wasla-border)]">
                        {users.map((user) => (
                            <tr
                                key={user.id}
                                onClick={() => onSelect(user.id)}
                                className="cursor-pointer transition hover:bg-[var(--wasla-background)]/60"
                            >
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-4">
                                        <Avatar name={user.name} role={user.role} />
                                        <div className="min-w-0">
                                            <p className="truncate font-bold">{getName(user)}</p>
                                            <p className="mt-0.5 flex items-center gap-1.5 text-[var(--wasla-muted)]">
                                                <Mail size={13} />
                                                <span dir="ltr" className="truncate">{user.email}</span>
                                            </p>
                                        </div>
                                    </div>
                                </td>

                                <td className="px-6 py-4">
                                    <Badge className={roleStyles[user.role]}>{tr.roles[user.role]}</Badge>
                                </td>

                                <td className="px-6 py-4">
                                    <Badge className={statusStyles[user.status]}>
                                        <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[user.status]}`} />
                                        {tr.statuses[user.status]}
                                    </Badge>
                                </td>

                                <td className="px-6 py-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <DetailsButton user={user} tr={tr} onSelect={onSelect} />
                                        <ToggleButton user={user} tr={tr} onToggleStatus={onToggleStatus} />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile cards */}
            <ul className="space-y-3 md:hidden">
                {users.map((user) => (
                    <li
                        key={user.id}
                        onClick={() => onSelect(user.id)}
                        className="cursor-pointer rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-4"
                    >
                        <div className="flex items-start gap-3">
                            <Avatar name={user.name} role={user.role} />
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-bold">{getName(user)}</p>
                                <p dir="ltr" className="truncate text-sm text-[var(--wasla-muted)] text-start rtl:text-end">
                                    {user.email}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <Badge className={roleStyles[user.role]}>{tr.roles[user.role]}</Badge>
                            <Badge className={statusStyles[user.status]}>
                                <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[user.status]}`} />
                                {tr.statuses[user.status]}
                            </Badge>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--wasla-border)] pt-4">
                            <DetailsButton user={user} tr={tr} onSelect={onSelect} />
                            <ToggleButton user={user} tr={tr} onToggleStatus={onToggleStatus} />
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
}

export default UserTable;
