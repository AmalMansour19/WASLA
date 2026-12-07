
import {
    Languages,
    Moon,
    Sun,
    Menu,
    LayoutDashboard,
} from 'lucide-react';

function DashboardHeader({
    roleTitle,
    theme,
    toggleTheme,
    toggleLanguage,
    onOpenSidebar,
    language,
}) {
    const isArabic = language === 'ar';
    const isDark = theme === 'dark';

    return (
        <header className="relative z-20 flex min-h-[76px] shrink-0 items-center justify-between gap-3 border-b border-[var(--wasla-border)] bg-[var(--wasla-surface)]/95 px-3 shadow-[0_2px_12px_rgba(15,35,55,0.025)] backdrop-blur-xl sm:min-h-[84px] sm:px-6 lg:px-8">

            {/* Page Title */}
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">

                {/* Mobile Menu */}
                <button
                    type="button"
                    onClick={onOpenSidebar}
                    aria-label={isArabic ? 'فتح القائمة' : 'Open sidebar'}
                    className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-background)] text-[var(--wasla-text)] transition-all duration-200 hover:border-[#F28A38]/40 hover:bg-[#F28A38]/10 hover:text-[#F28A38] active:scale-95 lg:hidden"
                >
                    <Menu size={20} strokeWidth={2} />
                </button>

                {/* Title Icon */}
                <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F28A38]/10 text-[#F28A38] sm:flex">
                    <LayoutDashboard size={21} strokeWidth={1.9} />
                </div>

                {/* Title */}
                <div className="min-w-0">
                    <p className="mb-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#F28A38] sm:text-[10px]">
                        {isArabic ? 'مساحة العمل' : 'WORKSPACE'}
                    </p>

                    <h1 className="truncate text-[15px] font-extrabold tracking-tight text-[var(--wasla-text)] sm:text-xl">
                        {roleTitle}
                    </h1>
                </div>
            </div>

            {/* Header Actions */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">

                {/* Language */}
                <button
                    type="button"
                    onClick={toggleLanguage}
                    aria-label={isArabic ? 'Change language to English' : 'تغيير اللغة إلى العربية'}
                    title={isArabic ? 'English' : 'العربية'}
                    className="group flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-background)] px-2.5 text-[var(--wasla-text)] transition-all duration-200 hover:border-[#F28A38]/40 hover:bg-[#F28A38]/[0.07] hover:text-[#F28A38] active:scale-95 sm:h-11 sm:px-3"
                >
                    <Languages
                        size={17}
                        className="text-[#F28A38] transition-transform duration-300 group-hover:rotate-12"
                    />

                    <span className="text-xs font-bold">
                        {isArabic ? 'EN' : 'AR'}
                    </span>
                </button>

                {/* Divider */}
                <div className="h-7 w-px bg-[var(--wasla-border)]" />

                {/* Theme */}
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={
                        isDark
                            ? (isArabic ? 'تفعيل الوضع الفاتح' : 'Switch to light mode')
                            : (isArabic ? 'تفعيل الوضع الداكن' : 'Switch to dark mode')
                    }
                    title={
                        isDark
                            ? (isArabic ? 'الوضع الفاتح' : 'Light mode')
                            : (isArabic ? 'الوضع الداكن' : 'Dark mode')
                    }
                    className="group flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-background)] text-[var(--wasla-text)] transition-all duration-200 hover:border-[#F28A38]/40 hover:bg-[#F28A38]/[0.07] hover:text-[#F28A38] active:scale-95 sm:h-11 sm:w-11"
                >
                    {isDark ? (
                        <Sun
                            size={19}
                            className="text-[#FFAD65] transition-transform duration-300 group-hover:rotate-45"
                        />
                    ) : (
                        <Moon
                            size={19}
                            className="transition-transform duration-300 group-hover:-rotate-12"
                        />
                    )}
                </button>
            </div>
        </header>
    );
}

export default DashboardHeader;
