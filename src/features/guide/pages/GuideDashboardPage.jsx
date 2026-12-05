
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
    ArrowUpRight,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Clock3,
    Compass,
    MapPin,
    Plus,
    Sparkles,
    UsersRound,
    UserRound,
    Wallet,
    TrendingUp,
    BarChart3,
    Filter,
    X,
} from 'lucide-react';

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
} from 'recharts';

import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import { MOCK_TRIPS } from './GuideTripsPage.jsx';
import { BOOKINGS } from '../bookingsData.js';

const CHART_COLORS = ['#F28A38', '#173B55', '#16A085'];

function GuideDashboardPage() {
    const { user } = useAuth();
    const { language } = usePreferences();
    const navigate = useNavigate();

    const isArabic = language === 'ar';

    const [period, setPeriod] = useState(6);
    const [metric, setMetric] = useState('bookings');
    const [selectedStatus, setSelectedStatus] = useState('all');

    const copy = {
        eyebrow: isArabic ? 'مساحتك لإدارة رحلاتك' : 'YOUR GUIDE WORKSPACE',
        welcome: isArabic ? 'مرحباً بعودتك،' : 'Welcome back,',
        subtitle: isArabic
            ? 'كل ما تحتاجه لإدارة جولاتك ومتابعة حجوزاتك في مكان واحد.'
            : 'Everything you need to manage your tours and keep track of your bookings.',
        manageTrips: isArabic ? 'إدارة رحلاتي' : 'Manage My Trips',
        bookings: isArabic ? 'طلبات الحجز' : 'Booking Requests',
        totalTrips: isArabic ? 'إجمالي الرحلات' : 'Total Trips',
        upcoming: isArabic ? 'الرحلات القادمة' : 'Upcoming Tours',
        tourists: isArabic ? 'إجمالي السياح' : 'Total Tourists',
        analytics: isArabic ? 'تحليلات الأداء' : 'Performance Analytics',
        analyticsSubtitle: isArabic
            ? 'تابع نشاط الحجوزات وأداء جولاتك.'
            : 'Track your booking activity and tour performance.',
        bookingActivity: isArabic ? 'نشاط الحجوزات' : 'Booking Activity',
        bookingActivityDesc: isArabic
            ? 'توزيع الحجوزات حسب الشهر.'
            : 'Booking distribution by scheduled month.',
        bookingCount: isArabic ? 'عدد الحجوزات' : 'Bookings',
        touristCount: isArabic ? 'عدد السياح' : 'Tourists',
        bookingStatus: isArabic ? 'حالات الحجوزات' : 'Booking Status',
        bookingStatusDesc: isArabic
            ? 'توزيع الحجوزات حسب الحالة.'
            : 'Distribution of booking requests by status.',
        popularTours: isArabic ? 'الجولات الأكثر حجزاً' : 'Popular Tours',
        popularToursDesc: isArabic
            ? 'ترتيب الجولات حسب عدد الحجوزات.'
            : 'Tours ranked by number of bookings.',
        upcomingTitle: isArabic ? 'رحلاتك القادمة' : 'Upcoming Tours',
        upcomingSubtitle: isArabic
            ? 'استعد لمغامراتك القادمة.'
            : 'Get ready for your next adventures.',
        viewAll: isArabic ? 'عرض كل الرحلات' : 'View all trips',
        noTrips: isArabic ? 'لا توجد رحلات قادمة حالياً' : 'No upcoming tours yet',
        noTripsDesc: isArabic
            ? 'أضف رحلة جديدة لتظهر هنا.'
            : 'Add a new trip and it will appear here.',
        upcomingBookings: isArabic
            ? 'الحجوزات القادمة'
            : 'Upcoming Booking Records',
        upcomingBookingsDesc: isArabic
            ? 'أقرب الحجوزات المسجلة في جدولك.'
            : 'Your nearest scheduled booking records.',
        viewBookings: isArabic ? 'عرض كل الحجوزات' : 'View all bookings',
        noBookings: isArabic ? 'لا توجد حجوزات لعرضها.' : 'No booking records to display.',
        pending: isArabic ? 'قيد الانتظار' : 'Pending',
        confirmed: isArabic ? 'مؤكد' : 'Confirmed',
        rejected: isArabic ? 'مرفوض' : 'Rejected',
        guests: isArabic ? 'سياح' : 'guests',
        days: isArabic ? 'أيام' : 'days',
        quickTitle: isArabic ? 'إدارة حسابك' : 'Manage Your Workspace',
        quickSubtitle: isArabic
            ? 'انتقل بسرعة إلى الأقسام الأساسية.'
            : 'Quick access to your essential dashboard sections.',
        profile: isArabic ? 'ملفي الشخصي' : 'My Profile',
        profileDesc: isArabic
            ? 'حدّث بياناتك ومعلوماتك المهنية.'
            : 'Keep your professional information up to date.',
        trips: isArabic ? 'رحلاتي' : 'My Trips',
        tripsDesc: isArabic
            ? 'أضف ونظّم جولاتك السياحية.'
            : 'Create and organize your tours.',
        bookingDesc: isArabic
            ? 'راجع طلبات الحجز وتابع حالاتها.'
            : 'Review booking requests and track their status.',
        egp: isArabic ? 'جنيه' : 'EGP',
        noChartData: isArabic ? 'لا توجد بيانات متاحة حالياً.' : 'No data available yet.',
        sampleNotice: isArabic
            ? 'الإحصائيات مبنية على البيانات التجريبية المتاحة حالياً.'
            : 'Analytics are based on the currently available sample records.',
        limitedNotice: isArabic
            ? 'البيانات المتاحة حالياً تتركز في ديسمبر 2026، لذلك قد تظهر شهور أخرى بدون نشاط.'
            : 'Available records are currently concentrated in December 2026, so other months may show no activity.',
        all: isArabic ? 'الكل' : 'All',
        clearFilter: isArabic ? 'إلغاء التصفية' : 'Clear filter',
        keepGoing: isArabic ? 'واصل رحلتك' : 'Keep moving forward',
        today: isArabic
            ? 'مغامرات وتجارب جديدة في انتظارك.'
            : 'New experiences are waiting for you.',
    };

    // -----------------------------
    // Trips data
    // -----------------------------

    const upcomingTrips = useMemo(() => {
        return MOCK_TRIPS
            .filter((trip) => trip.status === 'upcoming')
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 3);
    }, []);

    const totalTourists = MOCK_TRIPS.reduce(
        (total, trip) => total + Number(trip.tourists || 0),
        0
    );

    const pendingBookings = BOOKINGS.filter(
        (booking) => booking.status === 'pending'
    ).length;

    // -----------------------------
    // Booking analytics
    // -----------------------------

    const bookingChartData = useMemo(() => {
        const now = new Date();
        const months = [];

        for (let i = period - 1; i >= 0; i--) {
            const date = new Date(
                now.getFullYear(),
                now.getMonth() - i,
                1
            );

            const year = date.getFullYear();
            const monthNumber = String(date.getMonth() + 1).padStart(2, '0');
            const monthKey = `${year}-${monthNumber}`;

            const monthBookings = BOOKINGS.filter((booking) =>
                booking.date.startsWith(monthKey)
            );

            months.push({
                month: new Intl.DateTimeFormat(
                    isArabic ? 'ar-EG' : 'en-US',
                    { month: 'short' }
                ).format(date),
                bookings: monthBookings.length,
                tourists: monthBookings.reduce(
                    (total, booking) => total + Number(booking.guests || 0),
                    0
                ),
            });
        }

        return months;
    }, [period, isArabic]);

    const bookingStatusData = useMemo(() => {
        const statuses = [
            {
                status: 'confirmed',
                name: copy.confirmed,
                value: BOOKINGS.filter((item) => item.status === 'confirmed').length,
                color: '#16A085',
            },
            {
                status: 'pending',
                name: copy.pending,
                value: BOOKINGS.filter((item) => item.status === 'pending').length,
                color: '#F28A38',
            },
            {
                status: 'rejected',
                name: copy.rejected,
                value: BOOKINGS.filter((item) => item.status === 'rejected').length,
                color: '#DC6262',
            },
        ];

        return statuses.filter((item) => item.value > 0);
    }, [copy.confirmed, copy.pending, copy.rejected]);

    const popularTours = useMemo(() => {
        const groupedTours = BOOKINGS.reduce((result, booking) => {
            const key = booking.tourEn;

            if (!result[key]) {
                result[key] = {
                    name: isArabic ? booking.tourAr : booking.tourEn,
                    count: 0,
                };
            }

            result[key].count += 1;

            return result;
        }, {});

        return Object.values(groupedTours)
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
    }, [isArabic]);

    // أقرب الحجوزات القادمة أولاً
    const upcomingBookings = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return [...BOOKINGS]
            .filter((booking) => {
                const bookingDate = new Date(`${booking.date}T12:00:00`);
                return bookingDate >= today;
            })
            .filter((booking) => (
                selectedStatus === 'all' ||
                booking.status === selectedStatus
            ))
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 4);
    }, [selectedStatus]);

    // -----------------------------
    // Stats
    // -----------------------------

    const stats = [
        {
            label: copy.totalTrips,
            value: MOCK_TRIPS.length,
            icon: Compass,
            color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
        },
        {
            label: copy.upcoming,
            value: MOCK_TRIPS.filter((trip) => trip.status === 'upcoming').length,
            icon: CalendarDays,
            color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
        },
        {
            label: copy.tourists,
            value: totalTourists,
            icon: UsersRound,
            color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
        },
        {
            label: copy.bookings,
            value: pendingBookings,
            icon: ClipboardList,
            color: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
        },
    ];

    const quickLinks = [
        {
            title: copy.trips,
            description: copy.tripsDesc,
            icon: Compass,
            path: '/dashboard/guide/trips',
            color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
        },
        {
            title: copy.bookings,
            description: copy.bookingDesc,
            icon: ClipboardList,
            path: '/dashboard/guide/bookings',
            color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
        },
        {
            title: copy.profile,
            description: copy.profileDesc,
            icon: UserRound,
            path: '/dashboard/guide/profile',
            color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
        },
    ];

    // -----------------------------
    // Helpers
    // -----------------------------

    function formatDate(date) {
        return new Intl.DateTimeFormat(isArabic ? 'ar-EG' : 'en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        }).format(new Date(`${date}T12:00:00`));
    }

    function getTripTitle(trip) {
        return isArabic ? trip.titleAr || trip.title : trip.title;
    }

    function getTripLocation(trip) {
        return isArabic ? trip.locationAr || trip.location : trip.location;
    }

    function getStatus(status) {
        if (status === 'confirmed') return copy.confirmed;
        if (status === 'rejected') return copy.rejected;
        return copy.pending;
    }

    function getStatusStyle(status) {
        if (status === 'confirmed') {
            return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400';
        }

        if (status === 'rejected') {
            return 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400';
        }

        return 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400';
    }

    function handleStatusClick(status) {
        setSelectedStatus((current) => current === status ? 'all' : status);
    }

    const ArrowIcon = isArabic ? ChevronLeft : ChevronRight;

    const chartMetricKey = metric === 'bookings' ? 'bookings' : 'tourists';
    const chartMetricLabel = metric === 'bookings'
        ? copy.bookingCount
        : copy.touristCount;

    return (
        <main
            dir={isArabic ? 'rtl' : 'ltr'}
            className="mx-auto w-full max-w-[1500px] space-y-8 pb-10"
        >

            {/*HERO */}
            <section className="relative isolate min-h-[340px] overflow-hidden rounded-[30px] bg-[#0B2032] shadow-[0_20px_55px_rgba(11,32,50,0.18)] sm:min-h-[370px]">

                {/* Background image */}
                <img
                    src="/images/egypt-pyramids.jpg"
                    alt={isArabic ? 'أهرامات الجيزة' : 'Giza Pyramids'}
                    className="absolute inset-0 -z-30 h-full w-full object-cover object-center"
                />

                {/* Cinematic overlays */}
                <div className="absolute inset-0 -z-20 bg-[#091D2D]/70" />

                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#091D2D] via-[#102B40]/90 to-[#102B40]/35" />

                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#091D2D]/75 via-transparent to-[#091D2D]/15" />

                {/* Decorative light */}
                <div className="pointer-events-none absolute -end-24 -top-32 -z-10 h-80 w-80 rounded-full bg-[#F28A38]/15 blur-[100px]" />

                <div className="relative flex min-h-[340px] items-center px-6 py-10 sm:min-h-[370px] sm:px-10 lg:px-14">

                    <div className="max-w-3xl">

                        {/* Eyebrow */}
                        <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 backdrop-blur-xl">
                            <span className="h-2 w-2 rounded-full bg-[#F28A38] shadow-[0_0_12px_rgba(242,138,56,0.9)]" />

                            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/85">
                                {isArabic ? 'لوحة المرشد السياحي' : 'TOUR GUIDE WORKSPACE'}
                            </span>
                        </div>

                        {/* Greeting */}
                        <p className="text-sm font-medium tracking-wide text-white/65 sm:text-base">
                            {isArabic ? 'مرحباً بعودتك' : 'Welcome back'}
                        </p>

                        {/* Name */}
                        <h1 className="mt-3 break-words text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-[58px]">
                            {user?.name || (isArabic ? 'أيها المرشد' : 'Guide')}
                            <span className="text-[#F28A38]">.</span>
                        </h1>

                        {/* Divider */}
                        <div className="mt-5 flex items-center gap-3">
                            <span className="h-[3px] w-12 rounded-full bg-[#F28A38]" />
                            <span className="h-px w-16 bg-white/20" />
                        </div>

                        {/* Description */}
                        <p className="mt-5 max-w-xl text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
                            {copy.subtitle}
                        </p>

                        {/* Actions */}
                        <div className="mt-8 flex flex-wrap items-center gap-3">

                            <button
                                type="button"
                                onClick={() => navigate('/dashboard/guide/trips')}
                                className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#F28A38] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#e87927] hover:shadow-[0_12px_30px_rgba(242,138,56,0.25)]"
                            >
                                <Plus size={18} className="transition-transform duration-300 group-hover:rotate-90" />
                                {copy.manageTrips}
                                <ArrowIcon size={17} />
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate('/dashboard/guide/bookings')}
                                className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/20 bg-white/[0.08] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/40 hover:bg-white/[0.15]"
                            >
                                <ClipboardList size={18} />
                                {copy.bookings}
                            </button>
                        </div>
                    </div>

                    {/* Decorative compass */}
                    <div className="pointer-events-none absolute bottom-[-55px] end-[-35px] hidden lg:block">
                        <div className="flex h-[310px] w-[310px] items-center justify-center rounded-full border border-white/[0.08]">
                            <div className="flex h-[245px] w-[245px] items-center justify-center rounded-full border border-white/[0.10]">
                                <div className="flex h-[180px] w-[180px] items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.025]">
                                    <Compass
                                        size={115}
                                        strokeWidth={0.65}
                                        className="text-white/20"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom accent */}
                    <div className="absolute bottom-0 start-0 h-[3px] w-full bg-gradient-to-r from-[#F28A38] via-[#F28A38]/40 to-transparent" />
                </div>
            </section>


            {/* STATS */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <article
                            key={stat.label}
                            className="group rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-medium text-[var(--wasla-muted)]">
                                        {stat.label}
                                    </p>

                                    <p className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--wasla-text)]">
                                        {stat.value.toLocaleString(isArabic ? 'ar-EG' : 'en-US')}
                                    </p>
                                </div>

                                <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl transition duration-300 group-hover:scale-110 ${stat.color}`}>
                                    <Icon size={25} />
                                </span>
                            </div>
                        </article>
                    );
                })}
            </section>

            {/* ANALYTICS HEADER */}
            <section className="space-y-5">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#F28A38]">
                        <TrendingUp size={18} />
                        {isArabic ? 'نظرة عامة على الأداء' : 'PERFORMANCE OVERVIEW'}
                    </div>

                    <h2 className="text-2xl font-extrabold text-[var(--wasla-text)]">
                        {copy.analytics}
                    </h2>

                    <p className="mt-1 text-sm text-[var(--wasla-muted)]">
                        {copy.analyticsSubtitle}
                    </p>
                </div>

                {/* BOOKING ACTIVITY + STATUS */}
                <div className="grid items-stretch gap-5 xl:grid-cols-[1.5fr_1fr]">

                    {/* BOOKING ACTIVITY */}
                    <article className="min-w-0 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#F28A38]/10 text-[#F28A38]">
                                        <BarChart3 size={21} />
                                    </span>

                                    <div>
                                        <h3 className="font-extrabold text-[var(--wasla-text)]">
                                            {copy.bookingActivity}
                                        </h3>

                                        <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                            {copy.bookingActivityDesc}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* PERIOD FILTER */}
                            <div className="flex rounded-xl bg-[var(--wasla-background)] p-1">
                                {[3, 6, 12].map((value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setPeriod(value)}
                                        className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                                            period === value
                                                ? 'bg-[#102B40] text-white shadow-sm'
                                                : 'text-[var(--wasla-muted)] hover:text-[var(--wasla-text)]'
                                        }`}
                                    >
                                        {value === 12 ? '1Y' : `${value}M`}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* METRIC FILTER */}
                        <div className="mt-6 flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setMetric('bookings')}
                                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                                    metric === 'bookings'
                                        ? 'bg-[#F28A38]/10 text-[#E87927]'
                                        : 'text-[var(--wasla-muted)] hover:bg-[var(--wasla-background)]'
                                }`}
                            >
                                {copy.bookingCount}
                            </button>

                            <button
                                type="button"
                                onClick={() => setMetric('tourists')}
                                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                                    metric === 'tourists'
                                        ? 'bg-[#F28A38]/10 text-[#E87927]'
                                        : 'text-[var(--wasla-muted)] hover:bg-[var(--wasla-background)]'
                                }`}
                            >
                                {copy.touristCount}
                            </button>
                        </div>

                        <div className="mt-5 h-[260px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={bookingChartData}
                                    margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="4 4"
                                        vertical={false}
                                        stroke="var(--wasla-border)"
                                    />

                                    <XAxis
                                        dataKey="month"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'var(--wasla-muted)', fontSize: 11 }}
                                        dy={10}
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'var(--wasla-muted)', fontSize: 11 }}
                                    />

                                    <Tooltip
                                        cursor={{ fill: 'rgba(242,138,56,0.08)' }}
                                        contentStyle={{
                                            backgroundColor: 'var(--wasla-surface)',
                                            border: '1px solid var(--wasla-border)',
                                            borderRadius: '12px',
                                            color: 'var(--wasla-text)',
                                            fontSize: '12px',
                                        }}
                                        formatter={(value) => [value, chartMetricLabel]}
                                    />

                                    <Bar
                                        dataKey={chartMetricKey}
                                        name={chartMetricLabel}
                                        fill="#F28A38"
                                        radius={[7, 7, 0, 0]}
                                        maxBarSize={38}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <p className="mt-3 text-xs leading-5 text-[var(--wasla-muted)]">
                            {copy.limitedNotice}
                        </p>
                    </article>

                    {/* BOOKING STATUS */}
                    <article className="min-w-0 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm sm:p-6">
                        <div className="flex items-center gap-3">
                            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                <ClipboardList size={21} />
                            </span>

                            <div>
                                <h3 className="font-extrabold text-[var(--wasla-text)]">
                                    {copy.bookingStatus}
                                </h3>

                                <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                    {copy.bookingStatusDesc}
                                </p>
                            </div>
                        </div>

                        <div className="relative mt-3 h-[220px]">
                            {bookingStatusData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={bookingStatusData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={58}
                                            outerRadius={88}
                                            paddingAngle={5}
                                            stroke="none"
                                            onClick={(entry) => {
                                                if (entry?.status) {
                                                    handleStatusClick(entry.status);
                                                }
                                            }}
                                            style={{ cursor: 'pointer', outline: 'none' }}
                                        >
                                            {bookingStatusData.map((entry) => (
                                                <Cell
                                                    key={entry.status}
                                                    fill={entry.color}
                                                />
                                            ))}
                                        </Pie>

                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'var(--wasla-surface)',
                                                border: '1px solid var(--wasla-border)',
                                                borderRadius: '12px',
                                                color: 'var(--wasla-text)',
                                                fontSize: '12px',
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full items-center justify-center text-sm text-[var(--wasla-muted)]">
                                    {copy.noChartData}
                                </div>
                            )}

                            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-3xl font-extrabold text-[var(--wasla-text)]">
                                    {BOOKINGS.length}
                                </span>
                                <span className="mt-1 text-xs text-[var(--wasla-muted)]">
                                    {isArabic ? 'إجمالي الحجوزات' : 'Total bookings'}
                                </span>
                            </div>
                        </div>

                        {/* CLICKABLE STATUS FILTERS */}
                        <div className="mt-2 space-y-2">
                            {bookingStatusData.map((item) => (
                                <button
                                    key={item.status}
                                    type="button"
                                    onClick={() => handleStatusClick(item.status)}
                                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition ${
                                        selectedStatus === item.status
                                            ? 'bg-[var(--wasla-background)] ring-1 ring-[#F28A38]/40'
                                            : 'hover:bg-[var(--wasla-background)]'
                                    }`}
                                >
                                    <span className="flex items-center gap-2 text-[var(--wasla-muted)]">
                                        <span
                                            className="h-2.5 w-2.5 rounded-full"
                                            style={{ backgroundColor: item.color }}
                                        />
                                        {item.name}
                                    </span>

                                    <span className="font-extrabold text-[var(--wasla-text)]">
                                        {item.value}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </article>
                </div>

                {/* POPULAR TOURS */}
                <article className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm sm:p-6">
                    <div
                        className={`mb-5 flex items-center gap-3 ${
                            isArabic ? 'flex-row-reverse text-right' : 'text-left'
                        }`}
                    >
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                            <TrendingUp size={21} />
                        </span>

                        <div>
                            <h3 className="font-extrabold text-[var(--wasla-text)]">
                                {copy.popularTours}
                            </h3>

                            <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                {copy.popularToursDesc}
                            </p>
                        </div>
                    </div>


{popularTours.length > 0 ? (
    <div
        className="h-[280px] w-full"
        dir="ltr"
    >
        <ResponsiveContainer width="100%" height="100%">
            <BarChart
                data={popularTours}
                layout="vertical"
                margin={{
                    top: 8,
                    right: isArabic ? 12 : 20,
                    left: isArabic ? 20 : 12,
                    bottom: 8,
                }}
            >
                <CartesianGrid
                    strokeDasharray="3 4"
                    horizontal={false}
                    vertical
                    stroke="var(--wasla-border)"
                />

                <XAxis
                    type="number"
                    reversed={isArabic}
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                        fill: "var(--wasla-muted)",
                        fontSize: 11,
                    }}
                    
                />

                <YAxis
                    type="category"
                    dataKey="name"
                    orientation={isArabic ? "right" : "left"}
                    width={150}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                        fill: "var(--wasla-muted)",
                        fontSize: 11,
                        textAnchor: isArabic ? "start" : "end",
                    }}
                />

                <Tooltip
                    cursor={{
                        fill: "rgba(242,138,56,0.08)",
                    }}
                    contentStyle={{
                        backgroundColor: "var(--wasla-surface)",
                        border: "1px solid var(--wasla-border)",
                        borderRadius: "12px",
                        color: "var(--wasla-text)",
                        fontSize: "12px",
                        direction: isArabic ? "rtl" : "ltr",
                        textAlign: isArabic ? "right" : "left",
                    }}
                    formatter={(value) => [
                        value,
                        isArabic ? "عدد الحجوزات" : "Bookings",
                    ]}
                />

                <Bar
                    dataKey="count"
                    fill="#F28A38"
                    radius={isArabic ? [0, 7, 7, 0] : [0, 7, 7, 0]}
                    maxBarSize={28}
                />
            </BarChart>
        </ResponsiveContainer>
    </div>
) : (
    <p className="py-10 text-center text-sm text-[var(--wasla-muted)]">
        {copy.noChartData}
    </p>
)}

                </article>
            </section>

            {/* UPCOMING TOURS */}
            <section>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#F28A38]">
                            <CalendarDays size={17} />
                            {isArabic ? 'على جدولك' : 'ON YOUR SCHEDULE'}
                        </div>

                        <h2 className="text-2xl font-extrabold text-[var(--wasla-text)]">
                            {copy.upcomingTitle}
                        </h2>

                        <p className="mt-1 text-sm text-[var(--wasla-muted)]">
                            {copy.upcomingSubtitle}
                        </p>
                    </div>

<Link
    to="/dashboard/guide/trips"
    className="
        inline-flex items-center gap-1
        text-sm font-bold text-[#E87927]
        transform-gpu
        transition-transform duration-300 ease-in-out
        hover:-translate-y-1
        motion-reduce:transition-none
    "
>
    {isArabic ? 'إدارة الرحلات' : 'Manage All Trips'}
    <ArrowIcon size={16} />
</Link>
                </div>

                {upcomingTrips.length > 0 ? (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {upcomingTrips.map((trip) => (
                            <article
                                key={trip.id}
                                className="group overflow-hidden rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                            >
                                <div className="relative h-48 overflow-hidden bg-[#102B40]">
                                    <img
                                        src={trip.image}
                                        alt={isArabic ? trip.imageAltAr : trip.imageAlt}
                                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                        onError={(event) => {
                                            event.currentTarget.style.display = 'none';
                                        }}
                                    />

                                    <span className="absolute start-4 top-4 rounded-full border border-white/20 bg-[#102B40]/80 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                                        {isArabic ? 'رحلة قادمة' : 'Upcoming'}
                                    </span>

                                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 to-transparent" />

                                    <div className="absolute bottom-4 start-4 flex items-center gap-2 text-sm font-semibold text-white">
                                        <MapPin size={15} />
                                        {getTripLocation(trip)}
                                    </div>
                                </div>

                                <div className="p-5">
                                    <h3 className="line-clamp-1 text-lg font-extrabold text-[var(--wasla-text)]">
                                        {getTripTitle(trip)}
                                    </h3>

                                    <div className="mt-4 grid grid-cols-2 gap-3">
                                        <div className="flex items-center gap-2 text-sm text-[var(--wasla-muted)]">
                                            <CalendarDays size={16} className="shrink-0 text-[#F28A38]" />
                                            <span>{formatDate(trip.date)}</span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-[var(--wasla-muted)]">
                                            <UsersRound size={16} className="shrink-0 text-[#F28A38]" />
                                            <span>
                                                {trip.tourists} {copy.guests}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between border-t border-[var(--wasla-border)] pt-4">
                                        <span className="flex items-center gap-2 text-xs font-medium text-[var(--wasla-muted)]">
                                            <Clock3 size={15} />
                                            {trip.duration} {copy.days}
                                        </span>

                                        <Link
                                            to={`/dashboard/guide/trips?trip=${encodeURIComponent(trip.id)}`}
                                            className="inline-flex items-center gap-1 text-sm font-bold text-[#E87927] transform-gpu transition-all duration-300 ease-in-out hover:-translate-y-1 hover:text-[#F28A38]"
                                        >
                                            {isArabic ? 'إدارة الرحلة' : 'Manage trip'}
                                            <ArrowIcon size={16} />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-5 py-12 text-center">
                        <Compass size={35} className="mx-auto text-[var(--wasla-muted)]" />

                        <h3 className="mt-4 font-bold text-[var(--wasla-text)]">
                            {copy.noTrips}
                        </h3>

                        <p className="mt-2 text-sm text-[var(--wasla-muted)]">
                            {copy.noTripsDesc}
                        </p>

                        <Link
                            to="/dashboard/guide/trips"
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#F28A38] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#e87927]"
                        >
                            <Plus size={17} />
                            {copy.manageTrips}
                        </Link>
                    </div>
                )}
            </section>

            {/* BOOKINGS + QUICK LINKS */}
            <section className="grid items-start gap-6 xl:grid-cols-[1.35fr_0.85fr]">

                {/* BOOKINGS */}
                <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm sm:p-6">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#F28A38]">
                                <ClipboardList size={17} />
                                {isArabic ? 'متابعة الحجوزات' : 'BOOKING MANAGEMENT'}
                            </div>

                            <h2 className="text-xl font-extrabold text-[var(--wasla-text)]">
                                {copy.upcomingBookings}
                            </h2>

                            <p className="mt-1 text-sm text-[var(--wasla-muted)]">
                                {copy.upcomingBookingsDesc}
                            </p>
                        </div>

                        <Link
                            to="/dashboard/guide/bookings"
                            className="text-sm font-bold text-[#E87927] transition hover:underline"
                        >
                            {copy.viewBookings}
                        </Link>
                    </div>

                    {/* ACTIVE FILTER */}
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <span className="flex items-center gap-1 text-xs text-[var(--wasla-muted)]">
                            <Filter size={14} />
                            {isArabic ? 'تصفية:' : 'Filter:'}
                        </span>

                        <button
                            type="button"
                            onClick={() => setSelectedStatus('all')}
                            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                                selectedStatus === 'all'
                                    ? 'bg-[#102B40] text-white'
                                    : 'bg-[var(--wasla-background)] text-[var(--wasla-muted)]'
                            }`}
                        >
                            {copy.all}
                        </button>

                        {bookingStatusData.map((item) => (
                            <button
                                key={item.status}
                                type="button"
                                onClick={() => handleStatusClick(item.status)}
                                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                                    selectedStatus === item.status
                                        ? 'bg-[#102B40] text-white'
                                        : 'bg-[var(--wasla-background)] text-[var(--wasla-muted)]'
                                }`}
                            >
                                {item.name}
                            </button>
                        ))}

                        {selectedStatus !== 'all' && (
                            <button
                                type="button"
                                onClick={() => setSelectedStatus('all')}
                                className="ms-auto inline-flex items-center gap-1 text-xs font-semibold text-[#E87927] hover:underline"
                            >
                                <X size={13} />
                                {copy.clearFilter}
                            </button>
                        )}
                    </div>

                    <div className="space-y-3">
                        {upcomingBookings.length > 0 ? (
                            upcomingBookings.map((booking) => (
                                <div
                                    key={booking.id}
                                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--wasla-border)] p-4 transition duration-200 hover:border-[#F28A38]/40 hover:bg-[var(--wasla-background)]"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#102B40]/10 text-[#173B55] dark:bg-white/10 dark:text-orange-300">
                                            <UserRound size={20} />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate font-bold text-[var(--wasla-text)]">
                                                {booking.tourist}
                                            </p>

                                            <p className="mt-1 truncate text-xs text-[var(--wasla-muted)]">
                                                {isArabic ? booking.tourAr : booking.tourEn}
                                            </p>

                                            <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                                {formatDate(booking.date)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span className="whitespace-nowrap text-sm font-bold text-[var(--wasla-text)]">
                                            {booking.price} {copy.egp}
                                        </span>

                                        <span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(booking.status)}`}>
                                            {getStatus(booking.status)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="rounded-xl border border-dashed border-[var(--wasla-border)] py-10 text-center">
                                <ClipboardList size={28} className="mx-auto text-[var(--wasla-muted)]" />
                                <p className="mt-3 text-sm text-[var(--wasla-muted)]">
                                    {copy.noBookings}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* QUICK LINKS */}
                <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm sm:p-6">
                    <div className="mb-6">
                        <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#F28A38]">
                            <Sparkles size={17} />
                            {isArabic ? 'وصول سريع' : 'QUICK ACCESS'}
                        </div>

                        <h2 className="text-xl font-extrabold text-[var(--wasla-text)]">
                            {copy.quickTitle}
                        </h2>

                        <p className="mt-1 text-sm text-[var(--wasla-muted)]">
                            {copy.quickSubtitle}
                        </p>
                    </div>

                    <div className="space-y-3">
                        {quickLinks.map((item) => {
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className="group flex items-center gap-4 rounded-xl border border-[var(--wasla-border)] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[#F28A38]/50 hover:shadow-md"
                                >
                                    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${item.color}`}>
                                        <Icon size={22} />
                                    </span>

                                    <span className="min-w-0 flex-1">
                                        <span className="block font-bold text-[var(--wasla-text)]">
                                            {item.title}
                                        </span>

                                        <span className="mt-1 block text-xs leading-5 text-[var(--wasla-muted)]">
                                            {item.description}
                                        </span>
                                    </span>

                                    <ArrowUpRight
                                        size={18}
                                        className="shrink-0 text-[var(--wasla-muted)] transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#F28A38]"
                                    />
                                </Link>
                            );
                        })}
                    </div>

                    <div className="mt-5 rounded-xl bg-[#102B40] p-4 text-white">
                        <div className="flex items-center gap-2 text-orange-300">
                            <Wallet size={18} />
                            <span className="text-sm font-bold">
                                {copy.keepGoing}
                            </span>
                        </div>

                        <p className="mt-2 text-xs leading-6 text-white/70">
                            {copy.today}
                        </p>
                    </div>
                </div>
            </section>

            <p className="text-center text-xs text-[var(--wasla-muted)]">
                {copy.sampleNotice}
            </p>
        </main>
    );
}

export default GuideDashboardPage;
