
import { Link } from 'react-router-dom';
import {
    MapPin,
    ArrowUp,
    ArrowUpRight,
    Compass,
    Globe2,
} from 'lucide-react';

import { usePreferences } from '../../app/contexts/PreferencesContext.jsx';

function Footer() {
    const { t, language } = usePreferences();

    const isArabic = language === 'ar';
    const year = new Date().getFullYear();

    const quickLinks = [
        { to: '/', key: 'home' },
        { to: '/places', key: 'explore' },
        { to: '/guides', key: 'guides' },
        { to: '/packages', key: 'packages' },
        { to: '/about', key: 'about' },
        { to: '/contact', key: 'contact' },
    ];

    const exploreLinks = [
        {
            to: '/places',
            title: isArabic ? 'اكتشف الأماكن' : 'Discover Places',
            description: isArabic ? 'أماكن تستحق الزيارة' : 'Places worth visiting',
        },
        {
            to: '/guides',
            title: isArabic ? 'المرشدون السياحيون' : 'Local Guides',
            description: isArabic ? 'اكتشف مصر مع الخبراء' : 'Explore with local experts',
        },
        {
            to: '/packages',
            title: isArabic ? 'الرحلات والباقات' : 'Travel Packages',
            description: isArabic ? 'خطط لرحلتك القادمة' : 'Plan your next journey',
        },
    ];

    return (
        <footer
            dir={isArabic ? 'rtl' : 'ltr'}
            className="relative overflow-hidden bg-[#091A29] text-white"
        >
            {/* Decorative background */}
            <div className="pointer-events-none absolute -right-40 top-20 h-80 w-80 rounded-full bg-[#F28A38]/[0.07] blur-[100px]" />
            <div className="pointer-events-none absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-[#244D70]/30 blur-[100px]" />

            <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">

                {/* CTA section */}
                <div className="relative -mt-1 overflow-hidden rounded-b-[28px] border-x border-b border-white/[0.08] bg-gradient-to-br from-[#183B56] via-[#14334B] to-[#102638] px-7 py-10 sm:px-12 sm:py-12 lg:px-16">
                    <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/[0.06]" />
                    <div className="pointer-events-none absolute -right-1 top-0 h-52 w-52 rounded-full border border-white/[0.06]" />

                    <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
                        <div className="max-w-2xl">
                            <div className="mb-4 inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#FFAD65]">
                                <Compass size={17} />
                                WASLA JOURNEYS
                            </div>

                            <h2 className="text-3xl font-black leading-tight sm:text-4xl lg:text-[40px]">
                                {isArabic
                                    ? 'رحلتك القادمة تبدأ من هنا.'
                                    : 'Your next adventure starts here.'}
                            </h2>

                            <p className="mt-4 max-w-xl text-base leading-8 text-[#C0D0DC] sm:text-[17px]">
                                {isArabic
                                    ? 'اكتشف أماكن جديدة، وقابل أشخاصًا مميزين، وعِش مصر بطريقة مختلفة.'
                                    : 'Discover new places, meet remarkable people, and experience Egypt differently.'}
                            </p>
                        </div>

                        <Link
                            to="/places"
                            className="group inline-flex shrink-0 items-center gap-3 rounded-xl bg-[#F28A38] px-7 py-4 text-base font-extrabold text-[#102B40] shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFAD65] hover:shadow-xl"
                        >
                            {isArabic ? 'ابدأ الاستكشاف' : 'Start Exploring'}

                            <ArrowUpRight
                                size={19}
                                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                        </Link>
                    </div>
                </div>

                {/* Main content */}
                <div className="grid grid-cols-1 gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_1fr] lg:gap-20 lg:py-20">

                    {/* Brand */}
                    <div>
                        <Link to="/" className="inline-flex items-center">
                            <div className="flex min-h-[92px] min-w-[190px] items-center justify-center rounded-2xl border border-white/10 bg-white/[0.07] px-5 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.16)]">
                                <img
                                    src="/images/wasla-logo.png"
                                    alt="WASLA"
                                    className="h-[76px] w-auto max-w-[230px] object-contain drop-shadow-[0_4px_12px_rgba(255,255,255,0.18)] transition-transform duration-300 hover:scale-105"
                                />
                            </div>
                        </Link>

                        <p className="mt-6 max-w-sm text-[15px] leading-8 text-[#B8C7D2]">
                            {isArabic
                                ? 'وصلة تجمعك بروح مصر. اكتشف وجهات استثنائية، وخطط رحلتك، واستمتع بتجارب محلية أصيلة.'
                                : 'WASLA connects you with the spirit of Egypt. Discover exceptional destinations, plan your journey, and enjoy authentic local experiences.'}
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-3 text-[15px] font-semibold text-[#D5E0E8]">
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#F28A38]/20 bg-[#F28A38]/10 text-[#FFAD65]">
                                <MapPin size={20} />
                            </span>
                            {t('country')}
                        </div>
                    </div>

                    {/* Quick links */}
                    <div>
                        <div className="mb-8">
                            <p className="mb-3 text-[11px] font-extrabold tracking-[0.2em] text-[#F28A38]">
                                {isArabic ? 'روابط مهمة' : 'QUICK ACCESS'}
                            </p>

                            <h3 className="text-xl font-extrabold">
                                {t('quickLinks')}
                            </h3>
                        </div>

                        <ul className="space-y-5">
                            {quickLinks.map((link) => (
                                <li key={link.to}>
                                    <Link
                                        to={link.to}
                                        className="group flex w-fit items-center gap-3 text-[15px] text-[#B8C7D2] transition-colors duration-300 hover:text-[#FFAD65]"
                                    >
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F28A38]/70 transition-all duration-300 group-hover:scale-150 group-hover:bg-[#FFAD65]" />
                                        {t(link.key)}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Explore */}
                    <div>
                        <div className="mb-8">
                            <p className="mb-3 text-[11px] font-extrabold tracking-[0.2em] text-[#F28A38]">
                                {isArabic ? 'اكتشف مصر' : 'EXPLORE EGYPT'}
                            </p>

                            <h3 className="text-xl font-extrabold">
                                {t('exploreEgypt')}
                            </h3>
                        </div>

                        <div className="space-y-4">
                            {exploreLinks.map((item) => (
                                <Link
                                    key={item.to}
                                    to={item.to}
                                    className="group flex items-start justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition-all duration-300 hover:border-[#F28A38]/40 hover:bg-white/[0.055]"
                                >
                                    <div>
                                        <p className="text-[15px] font-bold text-[#E7EDF2] transition-colors group-hover:text-[#FFAD65]">
                                            {item.title}
                                        </p>

                                        <p className="mt-2 text-sm leading-6 text-[#9FB2C2]">
                                            {item.description}
                                        </p>
                                    </div>

                                    <ArrowUpRight
                                        size={18}
                                        className="mt-1 shrink-0 text-[#F28A38] transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                                    />
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="border-t border-white/[0.09] py-7">
                    <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">

                        <p className="text-center text-sm leading-6 text-[#9FB2C2]">
                            © {year} WASLA. {t('allRightsReserved')}
                        </p>

                        <div className="flex items-center gap-5">
                            <span className="flex items-center gap-2 text-sm font-medium text-[#9FB2C2]">
                                <Globe2 size={17} className="text-[#F28A38]" />
                                {isArabic
                                    ? 'اكتشف مصر مع وصلة'
                                    : 'Discover Egypt with WASLA'}
                            </span>

                            <button
                                type="button"
                                onClick={() => window.scrollTo({
                                    top: 0,
                                    left: 0,
                                    behavior: 'smooth',
                                })}
                                aria-label={isArabic ? 'العودة للأعلى' : 'Back to top'}
                                className="group flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#FFAD65] transition-all duration-300 hover:-translate-y-1 hover:border-[#F28A38] hover:bg-[#F28A38] hover:text-[#102B40]"
                            >
                                <ArrowUp
                                    size={19}
                                    className="transition-transform duration-300 group-hover:-translate-y-0.5"
                                />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
