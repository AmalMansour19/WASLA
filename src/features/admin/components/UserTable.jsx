import { Ban, Mail, SearchX, ShieldCheck, UserCheck } from 'lucide-react';

import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';

const text = {
    en: {
        user: 'User',
        email: 'Email',
        role: 'Account Type',
        status: 'Status',
        actions: 'Actions',
        roles: { tourist: 'Tourist', guide: 'Tour Guide', admin: 'Admin' },
        statuses: { active: 'Active', disabled: 'Disabled' },
        disable: 'Disable',
        enable: 'Enable',
        protectedAdmin: 'Admin accounts cannot be disabled',
        emptyTitle: 'No users found',
        emptyText: 'Try another search term or change the filters.',
        clear: 'Clear filters',
    },
    ar: {
        user: 'المستخدم',
        email: 'البريد الإلكتروني',
        role: 'نوع الحساب',
        status: 'الحالة',
        actions: 'الإجراءات',
        roles: { tourist: 'سائح', guide: 'مرشد سياحي', admin: 'مدير النظام' },
        statuses: { active: 'نشط', disabled: 'معطّل' },
        disable: 'تعطيل',
        enable: 'تفعيل',
        protectedAdmin: 'لا يمكن تعطيل حسابات المدير',
        emptyTitle: 'لا يوجد مستخدمون',
        emptyText: 'جرّب كلمة بحث أخرى أو غيّر الفلاتر.',
        clear: 'مسح الفلاتر',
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

function ToggleButton({ user, tr, onToggleStatus }) {
    const isAdmin = user.role === 'admin';
    const isActive = user.status === 'active';

    if (isAdmin) {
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

    return (
        <button
            type="button"
            onClick={() => onToggleStatus(user.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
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

function Avatar({ name, role }) {
    return (
        <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${roleStyles[role]}`}
        >
            {getInitials(name)}
        </span>
    );
}

function UserTable({ users, onToggleStatus, onClear, hasFilters }) {
    const { language } = usePreferences();
    const tr = text[language] ?? text.en;

    const getName = (user) => (language === 'ar' ? user.nameAr : user.name);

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
                            <tr key={user.id} className="transition hover:bg-[var(--wasla-background)]/60">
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
                                    <ToggleButton user={user} tr={tr} onToggleStatus={onToggleStatus} />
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
                        className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-4"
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

                        <div className="mt-4 border-t border-[var(--wasla-border)] pt-4">
                            <ToggleButton user={user} tr={tr} onToggleStatus={onToggleStatus} />
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
}

export default UserTable;
