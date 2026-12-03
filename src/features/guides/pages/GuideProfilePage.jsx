import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Briefcase, Languages, MapPin, Star } from 'lucide-react';
import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import { getGuideById } from '../services/guidesService.js';
import { LANG_LABELS } from '../components/GuideCard.jsx';

function GuideProfilePage() {
    const { guideId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { language } = usePreferences();
    const isArabic = language === 'ar';

    const [guide, setGuide] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        getGuideById(guideId)
            .then(setGuide)
            .finally(() => setLoading(false));
    }, [guideId]);

    const BackIcon = isArabic ? ArrowRight : ArrowLeft;
    const backLink = (
        <Link to="/guides" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold hover:text-orange-500">
            <BackIcon size={18} />
            {isArabic ? 'الرجوع للمرشدين' : 'Back to guides'}
        </Link>
    );

    if (loading) {
        return <p className="py-20 text-center">{isArabic ? 'جاري التحميل...' : 'Loading...'}</p>;
    }

    // المرشد مش موجود
    if (!guide) {
        return (
            <section className="mx-auto max-w-3xl px-4 py-20 text-center">
                <h1 className="mb-4 text-3xl font-bold">
                    {isArabic ? 'المرشد غير موجود' : 'Guide not found'}
                </h1>
                {backLink}
            </section>
        );
    }

    const name = isArabic ? guide.nameAr : guide.nameEn;
    const bio = isArabic ? guide.bioAr : guide.bioEn;
    const initials = name.split(' ').slice(0, 2).map((w) => w.charAt(0)).join('');

    // لو مش عامل login يروح يسجل الأول
   const handleBook = () => {
    if (!user) {
        navigate('/login');
        return;
    }

    navigate(`/booking?type=guide&itemId=${guide.id}`);
};

    return (
        <section className="mx-auto max-w-4xl px-4 py-12">
            {backLink}

            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-white/5">
                {/* الهيدر */}
                <div className="flex flex-col items-center gap-6 text-center md:flex-row md:text-start">
                    {guide.imageUrl ? (
                        <img
                            src={guide.imageUrl}
                            alt={name}
                            className="h-32 w-32 rounded-full object-cover ring-4 ring-orange-100"
                        />
                    ) : (
                        <div className="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-slate-800 to-slate-600 text-4xl font-bold text-orange-400 ring-4 ring-orange-100">
                            {initials}
                        </div>
                    )}

                    <div>
                        <h1 className="text-3xl font-bold">{name}</h1>
                        <p className="mt-2 flex items-center justify-center gap-2 opacity-70 md:justify-start">
                            <MapPin size={16} />
                            {guide.governorate}
                        </p>
                        <p className="mt-2 flex items-center justify-center gap-1 font-semibold md:justify-start">
                            <Star size={18} className="fill-orange-400 text-orange-400" />
                            {guide.rating}
                        </p>
                    </div>
                </div>

                {/* الأرقام */}
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-100 p-4 dark:bg-white/10">
                        <p className="flex items-center gap-2 text-sm opacity-70">
                            <Briefcase size={16} />
                            {isArabic ? 'الخبرة' : 'Experience'}
                        </p>
                        <p className="mt-1 text-xl font-bold">
                            {guide.experienceYears} {isArabic ? 'سنة' : 'years'}
                        </p>
                    </div>
                    <div className="rounded-xl bg-slate-100 p-4 dark:bg-white/10">
                        <p className="text-sm opacity-70">{isArabic ? 'السعر' : 'Price'}</p>
                        <p className="mt-1 text-xl font-bold">
                            {guide.pricePerDay} {isArabic ? 'ج.م / اليوم' : 'EGP / day'}
                        </p>
                    </div>
                </div>

                {/* النبذة */}
                <h2 className="mb-2 mt-8 text-xl font-bold">{isArabic ? 'نبذة' : 'About'}</h2>
                <p className="leading-8 opacity-80">{bio}</p>

                {/* اللغات */}
                <h2 className="mb-3 mt-8 flex items-center gap-2 text-xl font-bold">
                    <Languages size={20} />
                    {isArabic ? 'اللغات' : 'Languages'}
                </h2>
                <div className="flex flex-wrap gap-2">
                    {guide.languages.map((code) => (
                        <span
                            key={code}
                            className="rounded-full bg-orange-100 px-4 py-1 text-sm font-semibold text-orange-700"
                        >
                            {LANG_LABELS[code]?.[isArabic ? 'ar' : 'en'] ?? code}
                        </span>
                    ))}
                </div>

                {/* الحجز */}
                <button
                    type="button"
                    onClick={handleBook}
                    className="mt-10 w-full rounded-full bg-orange-500 py-3 text-lg font-semibold text-white transition hover:bg-orange-600"
                >
                    {isArabic ? 'احجز الآن' : 'Book Now'}
                </button>
            </div>
        </section>
    );
}

export default GuideProfilePage;