import { useEffect, useMemo, useState } from 'react';
import { Check, Search, UserCheck, UserPlus, UserX, Users, X } from 'lucide-react';

import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import UserTable, {
    AddUserDialog,
    DisableUserDialog,
    RoleChangeDialog,
    UserDetailsPanel,
} from '../components/UserTable.jsx';

/* ------------------------------------------------------------------ */
/*  Mock data (no backend yet)                                         */
/* ------------------------------------------------------------------ */

const initialUsers = [
    { id: 'u-001', name: 'Tourist User', nameAr: 'مستخدم سائح', email: 'tourist@wasla.com', role: 'tourist', status: 'active', joinedAt: '2026-01-12', lastActive: '2026-12-02', bookings: 9 },
    { id: 'u-002', name: 'Tour Guide', nameAr: 'مرشد سياحي', email: 'guide@wasla.com', role: 'guide', status: 'active', joinedAt: '2026-02-03', lastActive: '2026-12-01', bookings: 0 },
    { id: 'u-003', name: 'Admin', nameAr: 'مدير النظام', email: 'admin@wasla.com', role: 'admin', status: 'active', joinedAt: '2025-11-20', lastActive: '2026-12-03', bookings: 0 },
    { id: 'u-004', name: 'Sara Ahmed', nameAr: 'سارة أحمد', email: 'sara.ahmed@example.com', role: 'tourist', status: 'active', joinedAt: '2026-03-18', lastActive: '2026-11-30', bookings: 4 },
    { id: 'u-005', name: 'Omar Khaled', nameAr: 'عمر خالد', email: 'omar.khaled@example.com', role: 'tourist', status: 'disabled', joinedAt: '2026-04-02', lastActive: '2026-09-14', bookings: 2 },
    { id: 'u-006', name: 'Mona Hassan', nameAr: 'منى حسن', email: 'mona.hassan@example.com', role: 'guide', status: 'active', joinedAt: '2026-02-27', lastActive: '2026-12-02', bookings: 0 },
    { id: 'u-007', name: 'Youssef Ali', nameAr: 'يوسف علي', email: 'youssef.ali@example.com', role: 'guide', status: 'disabled', joinedAt: '2026-05-09', lastActive: '2026-08-21', bookings: 0 },
    { id: 'u-008', name: 'Nour El Din', nameAr: 'نور الدين', email: 'nour.eldin@example.com', role: 'tourist', status: 'active', joinedAt: '2026-06-15', lastActive: '2026-12-01', bookings: 6 },
    { id: 'u-009', name: 'Laila Mahmoud', nameAr: 'ليلى محمود', email: 'laila.mahmoud@example.com', role: 'tourist', status: 'active', joinedAt: '2026-07-01', lastActive: '2026-11-28', bookings: 3 },
    { id: 'u-010', name: 'Karim Fathy', nameAr: 'كريم فتحي', email: 'karim.fathy@example.com', role: 'guide', status: 'active', joinedAt: '2026-03-05', lastActive: '2026-12-02', bookings: 0 },
    { id: 'u-011', name: 'Hana Ibrahim', nameAr: 'هنا إبراهيم', email: 'hana.ibrahim@example.com', role: 'tourist', status: 'disabled', joinedAt: '2026-08-12', lastActive: '2026-10-03', bookings: 1 },
    { id: 'u-012', name: 'Ahmed Samir', nameAr: 'أحمد سمير', email: 'ahmed.samir@example.com', role: 'tourist', status: 'active', joinedAt: '2026-09-22', lastActive: '2026-12-03', bookings: 5 },
];

const text = {
    en: {
        eyebrow: 'Admin Panel',
        title: 'User Management',
        subtitle: 'View all accounts, search for a user and enable or disable access.',
        total: 'Total Users',
        active: 'Active',
        disabled: 'Disabled',
        search: 'Search by name or email...',
        allRoles: 'All account types',
        allStatuses: 'All statuses',
        roles: { tourist: 'Tourist', guide: 'Tour Guide', admin: 'Admin' },
        statuses: { active: 'Active', disabled: 'Disabled' },
        showing: 'Showing',
        of: 'of',
        users: 'users',
        clear: 'Clear filters',
        addUser: 'Add User',
        addedToast: 'User added',
        roleChangedToast: 'Account type updated',
        enabledToast: 'Account enabled',
        disabledToast: 'Account disabled',
        dismiss: 'Dismiss',
    },
    ar: {
        eyebrow: 'لوحة الإدارة',
        title: 'إدارة المستخدمين',
        subtitle: 'اعرض كل الحسابات، وابحث عن مستخدم، وفعّل الحساب أو عطّله.',
        total: 'إجمالي المستخدمين',
        active: 'نشط',
        disabled: 'معطّل',
        search: 'ابحث بالاسم أو البريد الإلكتروني...',
        allRoles: 'كل أنواع الحسابات',
        allStatuses: 'كل الحالات',
        roles: { tourist: 'سائح', guide: 'مرشد سياحي', admin: 'مدير النظام' },
        statuses: { active: 'نشط', disabled: 'معطّل' },
        showing: 'عرض',
        of: 'من',
        users: 'مستخدم',
        clear: 'مسح الفلاتر',
        addUser: 'إضافة مستخدم',
        addedToast: 'تمت إضافة المستخدم',
        roleChangedToast: 'تم تحديث نوع الحساب',
        enabledToast: 'تم تفعيل الحساب',
        disabledToast: 'تم تعطيل الحساب',
        dismiss: 'إغلاق',
    },
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function AdminUsersPage() {
    const { language } = usePreferences();
    const { user: currentUser } = useAuth();
    const tr = text[language] ?? text.en;

    const [users, setUsers] = useState(initialUsers);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [toast, setToast] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedId, setSelectedId] = useState(null);
    const [userToDisable, setUserToDisable] = useState(null);
    const [showAddUser, setShowAddUser] = useState(false);
    const [roleChange, setRoleChange] = useState(null);

    // Fake loading so the skeleton shows. Remove this when real data comes from an API.
    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!toast) return undefined;

        const timer = setTimeout(() => setToast(''), 2200);
        return () => clearTimeout(timer);
    }, [toast]);

    const counts = useMemo(
        () => ({
            total: users.length,
            active: users.filter((user) => user.status === 'active').length,
            disabled: users.filter((user) => user.status === 'disabled').length,
        }),
        [users]
    );

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLowerCase();

        return users.filter((user) => {
            const matchesSearch =
                !query ||
                [user.name, user.nameAr, user.email].some((value) => value.toLowerCase().includes(query));

            return (
                matchesSearch &&
                (roleFilter === 'all' || user.role === roleFilter) &&
                (statusFilter === 'all' || user.status === statusFilter)
            );
        });
    }, [users, search, roleFilter, statusFilter]);

    const hasFilters = Boolean(search.trim()) || roleFilter !== 'all' || statusFilter !== 'all';

    const clearFilters = () => {
        setSearch('');
        setRoleFilter('all');
        setStatusFilter('all');
    };

    const selectedUser = users.find((user) => user.id === selectedId) ?? null;

    /* ---------- Roles ---------- */

    const adminCount = users.filter((user) => user.role === 'admin').length;

    const isCurrentUser = (user) =>
        Boolean(currentUser?.email) && user.email.toLowerCase() === currentUser.email.toLowerCase();

    // Why the account type of this user can't be changed (or null if it can)
    const getRoleLock = (user) => {
        if (isCurrentUser(user)) return 'self';
        if (user.role === 'admin' && adminCount <= 1) return 'lastAdmin';
        return null;
    };

    const applyRole = (id, role) => {
        setUsers((current) => current.map((user) => (user.id === id ? { ...user, role } : user)));
        setToast(tr.roleChangedToast);
    };

    // Granting or removing admin access asks for confirmation first
    const requestRoleChange = (user, role) => {
        if (role === user.role || getRoleLock(user)) return;

        if (role === 'admin' || user.role === 'admin') {
            setRoleChange({ user, role });
            return;
        }

        applyRole(user.id, role);
    };

    // Demo only: the new user appears in the list but can't log in until there is a backend
    const addUser = ({ name, email, role }) => {
        setUsers((current) => [
            {
                id: `u-${Date.now()}`,
                name,
                nameAr: name,
                email,
                role,
                status: 'active',
                joinedAt: new Date().toISOString().slice(0, 10),
                lastActive: null,
                bookings: 0,
            },
            ...current,
        ]);
        setShowAddUser(false);
        setToast(tr.addedToast);
    };

    // Disabling asks for confirmation first, enabling is immediate
    const requestToggle = (user) => {
        if (user.role === 'admin') return;

        if (user.status === 'active') {
            setUserToDisable(user);
            return;
        }

        toggleStatus(user.id);
    };

    const toggleStatus = (id) => {
        const target = users.find((user) => user.id === id);
        if (!target || target.role === 'admin') return;

        const nextStatus = target.status === 'active' ? 'disabled' : 'active';

        setUsers((current) =>
            current.map((user) => (user.id === id ? { ...user, status: nextStatus } : user))
        );
        setToast(nextStatus === 'active' ? tr.enabledToast : tr.disabledToast);
    };

    const stats = [
        { label: tr.total, value: counts.total, icon: Users, tone: 'bg-[var(--wasla-primary)]/10 text-[var(--wasla-primary)]' },
        { label: tr.active, value: counts.active, icon: UserCheck, tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300' },
        { label: tr.disabled, value: counts.disabled, icon: UserX, tone: 'bg-rose-500/10 text-rose-600 dark:text-rose-300' },
    ];

    const selectClass =
        'h-12 rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-4 text-sm font-medium text-[var(--wasla-text)] outline-none transition focus:border-[#F47C36]';

    return (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            {/* Header */}
            <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F47C36]">{tr.eyebrow}</p>
                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">{tr.title}</h1>
                    <p className="mt-2 max-w-2xl text-[var(--wasla-muted)]">{tr.subtitle}</p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowAddUser(true)}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F47C36] px-6 py-3 font-bold text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-0.5 hover:bg-[#D96322]"
                >
                    <UserPlus size={18} />
                    {tr.addUser}
                </button>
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
                            <p className="text-3xl font-extrabold leading-none">
                                {loading ? <span className="inline-block h-8 w-10 animate-pulse rounded-lg bg-[var(--wasla-border)]" /> : value}
                            </p>
                            <p className="mt-1.5 text-sm text-[var(--wasla-muted)]">{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Toolbar */}
            <div className="mt-8 grid gap-3 md:grid-cols-[1fr_220px_200px]">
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

                <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className={selectClass}>
                    <option value="all">{tr.allRoles}</option>
                    {Object.entries(tr.roles).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>

                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={selectClass}>
                    <option value="all">{tr.allStatuses}</option>
                    {Object.entries(tr.statuses).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </div>

            {/* Result count */}
            <div className="mb-4 mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--wasla-muted)]">
                <p>
                    {tr.showing} <strong className="text-[var(--wasla-text)]">{filteredUsers.length}</strong> {tr.of}{' '}
                    <strong className="text-[var(--wasla-text)]">{users.length}</strong> {tr.users}
                </p>

                {hasFilters && (
                    <button type="button" onClick={clearFilters} className="font-bold text-[#F47C36] hover:underline">
                        {tr.clear}
                    </button>
                )}
            </div>

            <UserTable
                users={filteredUsers}
                loading={loading}
                onToggleStatus={requestToggle}
                onSelect={setSelectedId}
                onClear={clearFilters}
                hasFilters={hasFilters}
            />

            {selectedUser && (
                <UserDetailsPanel
                    user={selectedUser}
                    roleLock={getRoleLock(selectedUser)}
                    onClose={() => setSelectedId(null)}
                    onToggleStatus={requestToggle}
                    onChangeRole={requestRoleChange}
                />
            )}

            {showAddUser && (
                <AddUserDialog
                    existingEmails={users.map((user) => user.email.toLowerCase())}
                    onCancel={() => setShowAddUser(false)}
                    onSave={addUser}
                />
            )}

            {roleChange && (
                <RoleChangeDialog
                    user={roleChange.user}
                    newRole={roleChange.role}
                    onCancel={() => setRoleChange(null)}
                    onConfirm={() => {
                        applyRole(roleChange.user.id, roleChange.role);
                        setRoleChange(null);
                    }}
                />
            )}

            {userToDisable && (
                <DisableUserDialog
                    user={userToDisable}
                    onCancel={() => setUserToDisable(null)}
                    onConfirm={() => {
                        toggleStatus(userToDisable.id);
                        setUserToDisable(null);
                    }}
                />
            )}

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

export default AdminUsersPage;
