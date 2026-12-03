
import { Construction } from 'lucide-react';
import { usePreferences } from '../../app/contexts/PreferencesContext.jsx';

function DashboardPlaceholder({ title, titleAr }) {
    const { language } = usePreferences();
    const isArabic = language === 'ar';

    return (
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-8 text-center">
            <div className="mb-5 rounded-full bg-[#FF8A32]/10 p-5 text-[#FF8A32]">
                <Construction size={36} />
            </div>

            <h2 className="mb-3 text-2xl font-bold">
                {isArabic ? titleAr : title}
            </h2>

            <p className="max-w-md text-[var(--wasla-muted)]">
                {isArabic
                    ? 'نعمل حاليًا على تجهيز هذه الصفحة. ترقبوا التحديثات!'
                    : 'This page is currently under development. Stay tuned!'}
            </p>
        </div>
    );
}

export default DashboardPlaceholder;
