
import {
    Languages,
    Moon,
    Sun,
    Menu,
} from 'lucide-react';

function DashboardHeader({
    roleTitle,
    theme,
    toggleTheme,
    toggleLanguage,
    onOpenSidebar,
}) {
    return (
        <header className="flex min-h-20 items-center justify-between border-b border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-4 sm:px-6">

            {/* Page Title */}
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onOpenSidebar}
                    className="rounded-lg p-2 transition hover:bg-black/5 lg:hidden"
                    aria-label="Open sidebar"
                >
                    <Menu size={23} />
                </button>

                <h1 className="text-lg font-bold sm:text-xl">
                    {roleTitle}
                </h1>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={toggleLanguage}
                    className="rounded-lg p-2 transition hover:bg-black/5"
                    title="Change language"
                    aria-label="Change language"
                >
                    <Languages size={20} />
                </button>

                <button
                    type="button"
                    onClick={toggleTheme}
                    className="rounded-lg p-2 transition hover:bg-black/5"
                    title="Change theme"
                    aria-label="Change theme"
                >
                    {theme === 'light' ? (
                        <Moon size={20} />
                    ) : (
                        <Sun size={20} />
                    )}
                </button>
            </div>
        </header>
    );
}

export default DashboardHeader;
