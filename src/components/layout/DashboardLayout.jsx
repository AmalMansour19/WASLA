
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
        setSidebarOpen(false);
        navigate('/', { replace: true });
    }

    return (
        <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className="flex h-[100dvh] w-full overflow-hidden bg-[var(--wasla-background)] text-[var(--wasla-text)]"
        >
            {/* Sidebar */}
            <DashboardSidebar
                user={user}
                roleTitle={roleTitle}
                isArabic={isArabic}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                onLogout={handleLogout}
            />

            {/* Main Dashboard */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">

                {/* Header */}
                <DashboardHeader
                    roleTitle={roleTitle}
                    language={language}
                    theme={theme}
                    toggleTheme={toggleTheme}
                    toggleLanguage={toggleLanguage}
                    onOpenSidebar={() => setSidebarOpen(true)}
                />

                {/* Page Content */}
                <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-3 sm:p-5 lg:p-7 xl:p-8">
                    <div className="mx-auto w-full max-w-[1600px]">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}

export default DashboardLayout;
