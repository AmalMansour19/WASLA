
import { Link, NavLink } from 'react-router-dom';

import {
    LayoutDashboard,
    UserRound,
    CalendarCheck,
    Map,
    Heart,
    Star,
    MessageCircle,
    Users,
    UserRoundCheck,
    MapPinned,
    Package,
    Globe,
    LogOut,
    X,
    ChevronLeft,
} from 'lucide-react';

import { dashboardNavigation } from '../../app/config/dashboardNavigation.js';

const iconMap = {
    LayoutDashboard,
    UserRound,
    CalendarCheck,
    Map,
    Heart,
    Star,
    MessageCircle,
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
        <>
            {/* Mobile Overlay */}
            <button
                type="button"
                aria-label={isArabic ? 'إغلاق القائمة' : 'Close sidebar'}
                onClick={() => setSidebarOpen(false)}
                className={`
                    fixed inset-0 z-40 bg-[#071522]/65 backdrop-blur-[3px]
                    transition-opacity duration-300 lg:hidden
                    ${sidebarOpen
                        ? 'visible opacity-100'
                        : 'invisible pointer-events-none opacity-0'
                    }
                `}
            />

            {/* Sidebar */}
            <aside
                dir={isArabic ? 'rtl' : 'ltr'}
                className={`
                    fixed inset-y-0 z-50 flex
                    h-[100dvh] w-[min(82vw,300px)]
                    shrink-0 flex-col overflow-hidden
                    border-white/[0.07] bg-[#0C2031] text-white
                    shadow-[0_15px_60px_rgba(0,0,0,0.3)]
                    transition-transform duration-300 ease-out
                    lg:relative lg:z-30 lg:h-full lg:w-[265px]
                    lg:translate-x-0 lg:shadow-none
                    ${isArabic ? 'right-0 border-l' : 'left-0 border-r'}
                    ${sidebarOpen
                        ? 'translate-x-0'
                        : isArabic
                            ? 'translate-x-full'
                            : '-translate-x-full'
                    }
                `}
            >
                {/* Background Decoration */}
                <div className="pointer-events-none absolute -right-24 top-24 h-52 w-52 rounded-full bg-[#F28A38]/[0.07] blur-[75px]" />

                {/* Brand Header */}
                <div className="relative flex min-h-[70px] shrink-0 items-center justify-between border-b border-white/[0.07] px-4">
                    <Link
                        to="/"
                        onClick={() => setSidebarOpen(false)}
                        className="flex items-center"
                    >
                        <img
                            src="/images/wasla-logo.png"
                            alt="WASLA"
                            className="h-[43px] max-w-[155px] object-contain transition-transform duration-300 hover:scale-[1.04]"
                        />
                    </Link>

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        aria-label={isArabic ? 'إغلاق القائمة' : 'Close sidebar'}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* User Profile */}
                <div className="relative mx-3 mt-3 shrink-0 rounded-xl border border-white/[0.07] bg-white/[0.045] p-3 [@media(max-height:560px)]:mt-2 [@media(max-height:560px)]:p-2">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-[#F28A38]/70 bg-[#183B56]">
                            {user?.image ? (
                                <img
                                    src={user.image}
                                    alt={user?.name || 'User'}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-[#FFAD65]">
                                    <UserRound size={20} />
                                </div>
                            )}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-white">
                                {user?.name || (isArabic ? 'المستخدم' : 'User')}
                            </p>

                            <p className="mt-0.5 truncate text-xs font-medium text-[#FFAD65]">
                                {roleTitle}
                            </p>
                        </div>

                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#55D69E]" />
                    </div>
                </div>

                {/* Navigation Heading */}
                <div className="relative shrink-0 px-5 pb-2 pt-5 [@media(max-height:560px)]:pt-3">
                    <p className="text-[10px] font-bold tracking-[0.16em] text-[#7890A3]">
                        {isArabic ? 'القائمة الرئيسية' : 'MAIN MENU'}
                    </p>
                </div>

                {/* Navigation Links */}
                <nav className="relative min-h-0 flex-1 space-y-1 overflow-x-hidden overflow-y-auto overscroll-contain px-3 pb-3 [scrollbar-color:#36536A_transparent] [scrollbar-width:thin]">
                    {navigationItems.map((item) => {
                        const Icon = iconMap[item.icon];

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === `/dashboard/${user?.role}`}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) => `
                                    group relative flex min-h-[44px] items-center gap-3
                                    rounded-xl px-3 py-2
                                    text-[13px] font-semibold
                                    transition-all duration-200
                                    ${isActive
                                        ? 'bg-[#F28A38]/[0.12] text-[#FFAD65]'
                                        : 'text-[#A8BAC8] hover:bg-white/[0.06] hover:text-white'
                                    }
                                `}
                            >
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <span
                                                className={`absolute top-2 bottom-2 w-[3px] rounded-full bg-[#F28A38] ${
                                                    isArabic ? 'right-0' : 'left-0'
                                                }`}
                                            />
                                        )}

                                        <span
                                            className={`
                                                flex h-8 w-8 shrink-0 items-center justify-center
                                                rounded-lg transition-colors duration-200
                                                ${isActive
                                                    ? 'bg-[#F28A38]/15 text-[#FFAD65]'
                                                    : 'text-[#8299AA] group-hover:text-[#FFAD65]'
                                                }
                                            `}
                                        >
                                            {Icon && (
                                                <Icon size={18} strokeWidth={1.9} />
                                            )}
                                        </span>

                                        <span className="min-w-0 flex-1 truncate">
                                            {isArabic ? item.labelAr : item.label}
                                        </span>

                                        {isActive && (
                                            <ChevronLeft
                                                size={15}
                                                className="shrink-0 text-[#FFAD65]"
                                            />
                                        )}
                                    </>
                                )}
                            </NavLink>
                        );
                    })}

                    {/* More Links */}
                    <div className="!mt-4 border-t border-white/[0.07] pt-3">
                        <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.15em] text-[#71899C]">
                            {isArabic ? 'روابط إضافية' : 'MORE'}
                        </p>

                        <Link
                            to="/"
                            onClick={() => setSidebarOpen(false)}
                            className="group flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-semibold text-[#A8BAC8] transition-colors hover:bg-white/[0.06] hover:text-white"
                        >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8299AA] transition-colors group-hover:text-[#FFAD65]">
                                <Globe size={18} />
                            </span>

                            {isArabic ? 'الموقع الرئيسي' : 'Visit Website'}
                        </Link>
                    </div>
                </nav>

                {/* Bottom Actions */}
                <div className="relative shrink-0 border-t border-white/[0.07] px-3 py-3">
                    <button
                        type="button"
                        onClick={onLogout}
                        className="group flex min-h-[43px] w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-semibold text-[#DDA5A5] transition-colors hover:bg-red-400/[0.09] hover:text-red-300"
                    >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-400/[0.07] text-red-300 transition-colors group-hover:bg-red-400/[0.13]">
                            <LogOut size={18} />
                        </span>

                        {isArabic ? 'تسجيل الخروج' : 'Logout'}
                    </button>
                </div>
            </aside>
        </>
    );
}

export default DashboardSidebar;
