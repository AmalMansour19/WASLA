
import { Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';

import { useAuth } from '../../app/contexts/AuthContext.jsx';
import { usePreferences } from '../../app/contexts/PreferencesContext.jsx';

import DashboardSidebar from './DashboardSidebar.jsx';
import DashboardHeader from './DashboardHeader.jsx';

const dashboardTitles = {
    tourist: {
        en: 'Tourist Dashboard',
        ar: 'لوحة تحكم السائح',
    },
    guide: {
        en: 'Guide Dashboard',
        ar: 'لوحة تحكم المرشد',
    },
    admin: {
        en: 'Admin Dashboard',
        ar: 'لوحة تحكم الإدارة',
    },
};

function DashboardLayout() {
    const { user, logout } = useAuth();

    const {
        language,
        toggleLanguage,
        theme,
        toggleTheme,
    } = usePreferences();

    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const isArabic = language === 'ar';

    const roleTitle =
        dashboardTitles[user?.role]?.[language] || 'Dashboard';

    function handleLogout() {
        logout();
        navigate('/');
    }

    return (
        <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className="flex h-screen overflow-hidden bg-[var(--wasla-background)] text-[var(--wasla-text)]"
        >
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                />
            )}

            {/* Sidebar */}
            <DashboardSidebar
                user={user}
                roleTitle={roleTitle}
                isArabic={isArabic}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                onLogout={handleLogout}
            />

            {/* Main Content */}
            <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
                <DashboardHeader
                    roleTitle={roleTitle}
                    theme={theme}
                    toggleTheme={toggleTheme}
                    toggleLanguage={toggleLanguage}
                    onOpenSidebar={() => setSidebarOpen(true)}
                />

                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default DashboardLayout;
