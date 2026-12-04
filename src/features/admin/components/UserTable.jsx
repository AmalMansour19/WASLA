import { useEffect, useRef, useState } from 'react';
import {
    Ban,
    CalendarDays,
    Clock,
    Eye,
    Mail,
    SearchX,
    ShieldCheck,
    UserCheck,
    UserPlus,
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
        addTitle: 'Add a new user',
        addSubtitle: 'Create an account and choose what the person can do.',
        name: 'Full name',
        namePlaceholder: 'e.g. Sara Ahmed',
        emailPlaceholder: 'name@example.com',
        roleHints: {
            tourist: 'Browses places and books trips.',
            guide: 'Offers tours and manages bookings.',
            admin: 'Full access to manage users and guides.',
        },
        adminWarning: 'Admins can manage every user and guide. Only add people you trust.',
        nameRequired: 'Please enter a name.',
        emailInvalid: 'Please enter a valid email.',
        emailExists: 'This email is already used.',
        create: 'Add user',
        changeRole: 'Change account type',
        lockSelf: "You can't change your own account type.",
        lockLastAdmin: 'This is the only admin. Make another admin first.',
        promoteTitle: 'Make this user an Admin?',
        promoteText: 'will get full access to manage users and guides.',
        promoteAction: 'Yes, make admin',
        demoteTitle: 'Remove admin access?',
        demoteText: 'will lose access to the admin panel.',
        demoteAction: 'Yes, remove access',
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
        addTitle: 'إضافة مستخدم جديد',
        addSubtitle: 'أنشئ حسابًا واختر ما يستطيع الشخص فعله.',
        name: 'الاسم الكامل',
        namePlaceholder: 'مثال: سارة أحمد',
        emailPlaceholder: 'name@example.com',
        roleHints: {
            tourist: 'يتصفح الأماكن ويحجز الرحلات.',
            guide: 'يقدّم جولات ويدير الحجوزات.',
            admin: 'صلاحية كاملة لإدارة المستخدمين والمرشدين.',
        },
        adminWarning: 'يستطيع المدير إدارة كل المستخدمين والمرشدين. أضف من تثق بهم فقط.',
        nameRequired: 'اكتب الاسم.',
        emailInvalid: 'اكتب بريدًا إلكترونيًا صحيحًا.',
        emailExists: 'هذا البريد مستخدم بالفعل.',
        create: 'إضافة المستخدم',
        changeRole: 'تغيير نوع الحساب',
        lockSelf: 'لا يمكنك تغيير نوع حسابك أنت.',
        lockLastAdmin: 'هذا هو المدير الوحيد. عيّن مديرًا آخر أولًا.',
        promoteTitle: 'جعل هذا المستخدم مديرًا؟',
        promoteText: 'سيحصل على صلاحية كاملة لإدارة المستخدمين والمرشدين.',
        promoteAction: 'نعم، اجعله مديرًا',
        demoteTitle: 'إزالة صلاحية المدير؟',
        demoteText: 'سيفقد الوصول إلى لوحة الإدارة.',
        demoteAction: 'نعم، أزل الصلاحية',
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

export function UserDetailsPanel({ user, roleLock, onClose, onToggleStatus, onChangeRole }) {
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

                <div className="space-y-4 border-t border-[var(--wasla-border)] p-6">
                    <div>
                        <label htmlFor="user-role" className="text-sm font-bold">{tr.changeRole}</label>
                        <select
                            id="user-role"
                            value={user.role}
                            disabled={Boolean(roleLock)}
                            onChange={(event) => onChangeRole(user, event.target.value)}
                            className="mt-2 h-12 w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-background)] px-4 text-sm font-medium text-[var(--wasla-text)] outline-none transition focus:border-[#F47C36] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {Object.entries(tr.roles).map(([value, label]) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </select>
                        {roleLock && (
                            <p className="mt-2 flex items-start gap-1.5 text-xs text-[var(--wasla-muted)]">
                                <ShieldCheck size={14} className="mt-0.5 shrink-0" />
                                {roleLock === 'self' ? tr.lockSelf : tr.lockLastAdmin}
                            </p>
                        )}
                    </div>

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
/*  Add user dialog                                                    */
/* ------------------------------------------------------------------ */

// Demo only: the new user is added to the list but cannot log in yet (no backend).
export function AddUserDialog({ existingEmails, onCancel, onSave }) {
    const { language } = usePreferences();
    const tr = text[language] ?? text.en;
    const closeRef = useModal(onCancel);

    const [form, setForm] = useState({ name: '', email: '', role: 'tourist' });
    const [errors, setErrors] = useState({});

    const update = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
        setErrors((current) => ({ ...current, [field]: undefined }));
    };

    const submit = (event) => {
        event.preventDefault();

        const name = form.name.trim();
        const email = form.email.trim().toLowerCase();
        const nextErrors = {};

        if (!name) nextErrors.name = tr.nameRequired;

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = tr.emailInvalid;
        else if (existingEmails.includes(email)) nextErrors.email = tr.emailExists;

        if (Object.keys(nextErrors).length) {
            setErrors(nextErrors);
            return;
        }

        onSave({ name, email, role: form.role });
    };

    const inputClass = (field) =>
        `mt-2 h-12 w-full rounded-xl border bg-[var(--wasla-background)] px-4 text-sm text-[var(--wasla-text)] outline-none transition placeholder:text-[var(--wasla-muted)] focus:border-[#F47C36] ${
            errors[field] ? 'border-rose-500' : 'border-[var(--wasla-border)]'
        }`;

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
            onClick={onCancel}
        >
            <form
                role="dialog"
                aria-modal="true"
                aria-label={tr.addTitle}
                noValidate
                onSubmit={submit}
                onClick={(event) => event.stopPropagation()}
                className="wasla-admin-pop max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-[var(--wasla-surface)] shadow-2xl"
            >
                <div className="h-1.5 bg-gradient-to-r from-[var(--wasla-primary)] to-[#F47C36]" />

                <div className="p-8">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F47C36]/10 text-[#F47C36]">
                                <UserPlus size={22} />
                            </span>
                            <div>
                                <h2 className="text-xl font-extrabold">{tr.addTitle}</h2>
                                <p className="mt-0.5 text-sm text-[var(--wasla-muted)]">{tr.addSubtitle}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onCancel}
                            aria-label={tr.close}
                            className="rounded-full p-1.5 text-[var(--wasla-muted)] transition hover:bg-[var(--wasla-background)]"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <div className="mt-6 space-y-5">
                        <div>
                            <label htmlFor="new-user-name" className="text-sm font-bold">{tr.name}</label>
                            <input
                                ref={closeRef}
                                id="new-user-name"
                                value={form.name}
                                onChange={update('name')}
                                placeholder={tr.namePlaceholder}
                                className={inputClass('name')}
                            />
                            {errors.name && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-300">{errors.name}</p>}
                        </div>

                        <div>
                            <label htmlFor="new-user-email" className="text-sm font-bold">{tr.email}</label>
                            <input
                                id="new-user-email"
                                type="email"
                                dir="ltr"
                                value={form.email}
                                onChange={update('email')}
                                placeholder={tr.emailPlaceholder}
                                className={`${inputClass('email')} text-start`}
                            />
                            {errors.email && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-300">{errors.email}</p>}
                        </div>

                        <div>
                            <span className="text-sm font-bold">{tr.role}</span>
                            <div className="mt-2 space-y-2">
                                {Object.entries(tr.roles).map(([value, label]) => (
                                    <label
                                        key={value}
                                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                                            form.role === value
                                                ? 'border-[#F47C36] bg-[#F47C36]/5'
                                                : 'border-[var(--wasla-border)] hover:border-[var(--wasla-muted)]'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="new-user-role"
                                            value={value}
                                            checked={form.role === value}
                                            onChange={update('role')}
                                            className="mt-1 accent-[#F47C36]"
                                        />
                                        <span>
                                            <span className="block text-sm font-bold">{label}</span>
                                            <span className="block text-xs text-[var(--wasla-muted)]">{tr.roleHints[value]}</span>
                                        </span>
                                    </label>
                                ))}
                            </div>

                            {form.role === 'admin' && (
                                <p className="mt-3 flex items-start gap-2 rounded-xl bg-violet-500/10 p-3 text-xs leading-5 text-violet-700 dark:text-violet-300">
                                    <ShieldCheck size={15} className="mt-0.5 shrink-0" />
                                    {tr.adminWarning}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="mt-7 grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="rounded-xl border border-[var(--wasla-border)] px-4 py-3 font-semibold transition hover:bg-[var(--wasla-background)]"
                        >
                            {tr.cancel}
                        </button>
                        <button
                            type="submit"
                            className="rounded-xl bg-[#F47C36] px-4 py-3 font-bold text-white transition hover:bg-[#D96322]"
                        >
                            {tr.create}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Confirm role change (only when admin access is granted / removed)  */
/* ------------------------------------------------------------------ */

export function RoleChangeDialog({ user, newRole, onCancel, onConfirm }) {
    const { language } = usePreferences();
    const tr = text[language] ?? text.en;
    const closeRef = useModal(onCancel);

    const isPromote = newRole === 'admin';
    const name = language === 'ar' ? user.nameAr : user.name;

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
            onClick={onCancel}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-label={isPromote ? tr.promoteTitle : tr.demoteTitle}
                onClick={(event) => event.stopPropagation()}
                className="wasla-admin-pop w-full max-w-sm overflow-hidden rounded-3xl bg-[var(--wasla-surface)] text-center shadow-2xl"
            >
                <div className="h-1.5 bg-gradient-to-r from-violet-500 to-[#F47C36]" />

                <div className="p-8">
                    <span
                        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                            isPromote
                                ? 'bg-violet-500/10 text-violet-600 dark:text-violet-300'
                                : 'bg-rose-500/10 text-rose-600 dark:text-rose-300'
                        }`}
                    >
                        {isPromote ? <ShieldCheck size={28} /> : <Ban size={28} />}
                    </span>

                    <h2 className="mt-5 text-xl font-extrabold">{isPromote ? tr.promoteTitle : tr.demoteTitle}</h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--wasla-muted)]">
                        <strong className="text-[var(--wasla-text)]">{name}</strong>{' '}
                        {isPromote ? tr.promoteText : tr.demoteText}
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
                            className={`rounded-xl px-4 py-3 font-bold text-white transition ${
                                isPromote ? 'bg-violet-600 hover:bg-violet-700' : 'bg-rose-600 hover:bg-rose-700'
                            }`}
                        >
                            {isPromote ? tr.promoteAction : tr.demoteAction}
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
