
import { Link, NavLink } from 'react-router-dom';

import {
    LayoutDashboard,
    UserRound,
    CalendarCheck,
    Map,
    Heart,
    Star,
    Users,
    UserRoundCheck,
    MapPinned,
    Package,
    Globe,
    LogOut,
    X,
} from 'lucide-react';

import { dashboardNavigation } from '../../app/config/dashboardNavigation.js';

const iconMap = {
    LayoutDashboard,
    UserRound,
    CalendarCheck,
    Map,
    Heart,
    Star,
    Users,
    UserRoundCheck,
    MapPinned,
    Package,
};

function DashboardSidebar({
    user,
    roleTitle,
    isArabic,
    sidebarOpen,
    setSidebarOpen,
    onLogout,
}) {
    const navigationItems = dashboardNavigation[user?.role] || [];

    return (
        <aside
            className={`
                fixed inset-y-0 z-50 flex h-screen w-72 shrink-0 flex-col
                bg-[#102B43] text-white transition-transform
                duration-300 lg:relative lg:translate-x-0
                ${isArabic ? 'right-0' : 'left-0'}
                ${sidebarOpen
                    ? 'translate-x-0'
                    : isArabic
                        ? 'translate-x-full'
                        : 'translate-x-full'
                }
            `}
        >
            {/* Logo */}
            <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
                <Link
                    to="/"
                    className="text-2xl font-black tracking-widest text-white"
                >
                    WASLA
                </Link>

                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="lg:hidden"
                    aria-label="Close sidebar"
                >
                    <X size={22} />
                </button>
            </div>

            {/* User Info */}
            <div className="flex items-center gap-3 border-b border-white/10 p-5">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#FF8A32] bg-white/10">
                    {user?.image ? (
                        <img
                            src={user.image}
                            alt={user?.name || 'User'}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center text-white/80">
                            <UserRound size={25} />
                        </div>
                    )}
                </div>

                <div className="min-w-0">
                    <p className="truncate font-bold">
                        {user?.name}
                    </p>

                    <p className="mt-1 text-sm text-[#FFAD65]">
                        {roleTitle}
                    </p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2 overflow-y-auto p-4">
                {navigationItems.map((item) => {
                    const Icon = iconMap[item.icon];

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === `/dashboard/${user?.role}`}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) => `
                                flex items-center gap-3 rounded-xl px-4 py-3
                                font-semibold transition
                                ${isActive
                                    ? 'bg-[#FF8A32] text-[#102B43]'
                                    : 'text-white/80 hover:bg-white/10'
                                }
                            `}
                        >
                            {Icon && <Icon size={20} />}

                            <span>
                                {isArabic ? item.labelAr : item.label}
                            </span>
                        </NavLink>
                    );
                })}

                {/* Visit Website */}
                <Link
                    to="/"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 font-semibold text-white/80 transition hover:bg-white/10"
                >
                    <Globe size={20} />
                    {isArabic ? 'الموقع الرئيسي' : 'Visit Website'}
                </Link>
            </nav>

            {/* Logout */}
            <div className="border-t border-white/10 p-4">
                <button
                    type="button"
                    onClick={onLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-semibold text-red-300 transition hover:bg-red-500/10"
                >
                    <LogOut size={20} />
                    {isArabic ? 'تسجيل الخروج' : 'Logout'}
                </button>
            </div>
        </aside>
    );
}

export default DashboardSidebar;
