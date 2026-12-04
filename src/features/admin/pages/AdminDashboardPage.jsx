
import {
    Users,
    UserRoundCheck,
    MapPin,
    CalendarDays,
    Package,
    Star,
    ChartNoAxesCombined,
    Settings,
    ShieldCheck,
    TrendingUp,
    CheckCircle2,
    XCircle,
    Clock3,
    ArrowUpRight,
} from "lucide-react";

import { useAuth } from "../../../app/contexts/AuthContext.jsx";
import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";

import { getAdminUsers } from "../../auth/services/authService.js";
import { getAdminPlaces } from "../services/adminPlacesService.js";
import { getAdminPackages } from "../services/adminPackagesService.js";
import { getBookings } from "../../bookings/services/bookingService.js";

function AdminDashboardPage() {
    const { user } = useAuth();
    const { language } = usePreferences();

    const isArabic = language === "ar";
    const direction = isArabic ? "rtl" : "ltr";

    // Read dashboard data from existing services
    const users = getAdminUsers();
    const places = getAdminPlaces();
    const packages = getAdminPackages();
    const bookings = getBookings();

    // User statistics
    const totalUsers = users.length;

    const touristsCount = users.filter(
        (item) => item.role === "tourist"
    ).length;

    const guidesCount = users.filter(
        (item) => item.role === "guide"
    ).length;

    const adminsCount = users.filter(
        (item) => item.role === "admin"
    ).length;

    // Booking statistics
    const confirmedBookings = bookings.filter(
        (booking) =>
            String(booking.status).toLowerCase() === "confirmed"
    ).length;

    const cancelledBookings = bookings.filter(
        (booking) =>
            String(booking.status).toLowerCase() === "cancelled"
    ).length;

    const pendingBookings = bookings.filter(
        (booking) =>
            String(booking.status).toLowerCase() === "pending"
    ).length;

    // Places review statistics
    const placesNeedingReview = places.filter(
        (place) =>
            place.reviewStatus === "needs-review" ||
            place.reviewStatus === "not-reviewed"
    ).length;

    // Monthly bookings for the last six months
    const today = new Date();

    const monthlyBookings = Array.from(
        { length: 6 },
        (_, index) => {
            const date = new Date(
                today.getFullYear(),
                today.getMonth() - (5 - index),
                1
            );

            const year = date.getFullYear();
            const month = date.getMonth();

            const count = bookings.filter((booking) => {
                if (!booking.createdAt) return false;

                const bookingDate = new Date(booking.createdAt);

                return (
                    !Number.isNaN(bookingDate.getTime()) &&
                    bookingDate.getFullYear() === year &&
                    bookingDate.getMonth() === month
                );
            }).length;

            return {
                label: new Intl.DateTimeFormat(
                    isArabic ? "ar-EG" : "en-US",
                    { month: "short" }
                ).format(date),
                count,
            };
        }
    );

    const maxMonthlyBookings = Math.max(
        ...monthlyBookings.map((item) => item.count),
        1
    );

    // User distribution
    const userDistribution = [
        {
            label: isArabic ? "السياح" : "Tourists",
            count: touristsCount,
            color: "#3B82F6",
        },
        {
            label: isArabic ? "المرشدون" : "Guides",
            count: guidesCount,
            color: "#F47C36",
        },
        {
            label: isArabic ? "المسؤولون" : "Admins",
            count: adminsCount,
            color: "#8B5CF6",
        },
    ];

    const stats = [
        {
            label: isArabic ? "إجمالي المستخدمين" : "Total Users",
            value: totalUsers,
            icon: Users,
            color: "text-blue-500",
            background: "bg-blue-500/10",
            description: isArabic
                ? "جميع الحسابات المسجلة"
                : "All registered accounts",
        },
        {
            label: isArabic ? "المرشدون السياحيون" : "Tour Guides",
            value: guidesCount,
            icon: UserRoundCheck,
            color: "text-orange-500",
            background: "bg-orange-500/10",
            description: isArabic
                ? "حسابات المرشدين"
                : "Registered guide accounts",
        },
        {
            label: isArabic ? "الأماكن السياحية" : "Tourist Places",
            value: places.length,
            icon: MapPin,
            color: "text-emerald-500",
            background: "bg-emerald-500/10",
            description: isArabic
                ? "الأماكن المتاحة في المنصة"
                : "Places in the platform",
        },
        {
            label: isArabic ? "إجمالي الحجوزات" : "Total Bookings",
            value: bookings.length,
            icon: CalendarDays,
            color: "text-purple-500",
            background: "bg-purple-500/10",
            description: isArabic
                ? "كل الحجوزات المسجلة"
                : "All recorded bookings",
        },
        {
            label: isArabic ? "الباقات السياحية" : "Tour Packages",
            value: packages.length,
            icon: Package,
            color: "text-pink-500",
            background: "bg-pink-500/10",
            description: isArabic
                ? "الباقات الموجودة"
                : "Available packages",
        },
        {
            label: isArabic ? "الحجوزات المؤكدة" : "Confirmed Bookings",
            value: confirmedBookings,
            icon: CheckCircle2,
            color: "text-green-500",
            background: "bg-green-500/10",
            description: isArabic
                ? "الحجوزات المؤكدة حاليًا"
                : "Currently confirmed",
        },
    ];

    const sections = [
        {
            title: isArabic ? "إدارة المستخدمين" : "User Management",
            description: isArabic
                ? "عرض وإدارة حسابات المستخدمين."
                : "View and manage user accounts.",
            icon: Users,
        },
        {
            title: isArabic ? "إدارة المرشدين" : "Guide Management",
            description: isArabic
                ? "مراجعة وإدارة حسابات المرشدين السياحيين."
                : "Review and manage tour guide accounts.",
            icon: UserRoundCheck,
        },
        {
            title: isArabic ? "إدارة الأماكن" : "Places Management",
            description: isArabic
                ? "إضافة وتعديل ومراجعة الأماكن السياحية."
                : "Add, edit, and review tourist destinations.",
            icon: MapPin,
        },
        {
            title: isArabic ? "إدارة الحجوزات" : "Bookings Management",
            description: isArabic
                ? "متابعة الحجوزات وحالات الطلبات."
                : "Track bookings and request statuses.",
            icon: CalendarDays,
        },
        {
            title: isArabic ? "إدارة الباقات" : "Packages Management",
            description: isArabic
                ? "إدارة الباقات والجولات السياحية."
                : "Manage tour packages and trips.",
            icon: Package,
        },
        {
            title: isArabic ? "إدارة التقييمات" : "Reviews Management",
            description: isArabic
                ? "مراجعة تقييمات وآراء المستخدمين."
                : "Review user ratings and feedback.",
            icon: Star,
        },
        {
            title: isArabic ? "التقارير والإحصائيات" : "Reports & Analytics",
            description: isArabic
                ? "متابعة أداء المنصة والإحصائيات."
                : "Monitor platform performance and statistics.",
            icon: ChartNoAxesCombined,
        },
        {
            title: isArabic ? "إعدادات النظام" : "System Settings",
            description: isArabic
                ? "إدارة إعدادات المنصة."
                : "Manage platform settings.",
            icon: Settings,
        },
    ];

    const formatNumber = (value) =>
        new Intl.NumberFormat(isArabic ? "ar-EG" : "en-US").format(value);

    const bookingStatuses = [
        {
            label: isArabic ? "مؤكد" : "Confirmed",
            count: confirmedBookings,
            icon: CheckCircle2,
            color: "text-green-500",
            background: "bg-green-500",
        },
        {
            label: isArabic ? "ملغي" : "Cancelled",
            count: cancelledBookings,
            icon: XCircle,
            color: "text-red-500",
            background: "bg-red-500",
        },
        {
            label: isArabic ? "قيد الانتظار" : "Pending",
            count: pendingBookings,
            icon: Clock3,
            color: "text-amber-500",
            background: "bg-amber-500",
        },
    ];

    return (
        <main
            dir={direction}
            className="min-h-screen bg-[var(--wasla-background)] px-4 py-8 sm:px-6 lg:px-10"
        >
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <header className="mb-8">
                    <div className="mb-3 flex items-center gap-2 text-[var(--wasla-primary)]">
                        <ShieldCheck size={22} />
                        <span className="text-sm font-semibold">
                            {isArabic
                                ? "لوحة تحكم الإدارة"
                                : "Admin Dashboard"}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-[var(--wasla-text)] sm:text-3xl">
                                {isArabic
                                    ? `أهلاً ${user?.name || "بك"} 👋`
                                    : `Welcome, ${user?.name || "Admin"} 👋`}
                            </h1>

                            <p className="mt-2 text-sm text-[var(--wasla-muted)] sm:text-base">
                                {isArabic
                                    ? "تابع أداء منصة وصلة وأدر جميع أقسامها من مكان واحد."
                                    : "Monitor WASLA and manage all platform sections from one place."}
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-4 py-3">
                            <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                            <span className="text-xs font-medium text-[var(--wasla-muted)]">
                                {isArabic ? "نظرة عامة" : "Overview"}
                            </span>
                        </div>
                    </div>
                </header>

                {/* Statistics */}
                <section className="mb-10">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-[var(--wasla-text)]">
                            {isArabic ? "إحصائيات المنصة" : "Platform Statistics"}
                        </h2>

                        <span className="text-xs text-[var(--wasla-muted)]">
                            {isArabic ? "البيانات الحالية" : "Current data"}
                        </span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.label}
                                    className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-sm text-[var(--wasla-muted)]">
                                                {stat.label}
                                            </p>

                                            <p className="mt-3 text-3xl font-bold text-[var(--wasla-text)]">
                                                {formatNumber(stat.value)}
                                            </p>
                                        </div>

                                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.background} ${stat.color}`}>
                                            <Icon size={24} />
                                        </div>
                                    </div>

                                    <p className="mt-4 text-xs text-[var(--wasla-muted)]">
                                        {stat.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Charts */}
                <section className="mb-10">
                    <h2 className="mb-5 text-lg font-bold text-[var(--wasla-text)]">
                        {isArabic ? "تحليلات المنصة" : "Platform Analytics"}
                    </h2>

                    <div className="grid gap-5 lg:grid-cols-3">

                        {/* Monthly bookings chart */}
                        <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 lg:col-span-2">
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-[var(--wasla-text)]">
                                        {isArabic
                                            ? "الحجوزات خلال آخر 6 شهور"
                                            : "Bookings in the Last 6 Months"}
                                    </h3>

                                    <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                        {isArabic
                                            ? "حسب تاريخ إنشاء الحجز"
                                            : "Based on booking creation date"}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-[var(--wasla-primary)]/10 p-2 text-[var(--wasla-primary)]">
                                    <TrendingUp size={21} />
                                </div>
                            </div>

                            <div className="flex h-52 items-end gap-3 sm:gap-5">
                                {monthlyBookings.map((month, index) => {
                                    const height =
                                        month.count === 0
                                            ? 4
                                            : Math.max(
                                                (month.count / maxMonthlyBookings) * 100,
                                                8
                                            );

                                    return (
                                        <div
                                            key={`${month.label}-${index}`}
                                            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                                        >
                                            <span className="text-xs font-semibold text-[var(--wasla-text)]">
                                                {formatNumber(month.count)}
                                            </span>

                                            <div className="flex h-full w-full items-end justify-center">
                                                <div
                                                    className="w-full max-w-12 rounded-t-lg bg-[var(--wasla-accent)] transition-all duration-500"
                                                    style={{ height: `${height}%` }}
                                                    title={`${month.label}: ${month.count}`}
                                                />
                                            </div>

                                            <span className="text-xs text-[var(--wasla-muted)]">
                                                {month.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* User distribution */}
                        <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5">
                            <h3 className="font-bold text-[var(--wasla-text)]">
                                {isArabic
                                    ? "توزيع المستخدمين"
                                    : "User Distribution"}
                            </h3>

                            <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                {isArabic
                                    ? "حسب نوع الحساب"
                                    : "By account type"}
                            </p>

                            <div className="my-7 flex items-center justify-center">
                                <div
                                    className="flex h-36 w-36 flex-col items-center justify-center rounded-full"
                                    style={{
                                        background: `conic-gradient(
                                            #3B82F6 0% ${totalUsers ? touristsCount / totalUsers * 100 : 0}%,
                                            #F47C36 ${totalUsers ? touristsCount / totalUsers * 100 : 0}% ${totalUsers ? (touristsCount + guidesCount) / totalUsers * 100 : 0}%,
                                            #8B5CF6 ${totalUsers ? (touristsCount + guidesCount) / totalUsers * 100 : 0}% 100%
                                        )`,
                                    }}
                                >
                                    <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[var(--wasla-surface)]">
                                        <span className="text-2xl font-bold text-[var(--wasla-text)]">
                                            {formatNumber(totalUsers)}
                                        </span>
                                        <span className="text-[10px] text-[var(--wasla-muted)]">
                                            {isArabic ? "مستخدم" : "Users"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {userDistribution.map((item) => (
                                    <div
                                        key={item.label}
                                        className="flex items-center justify-between gap-3"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="h-3 w-3 rounded-full"
                                                style={{ backgroundColor: item.color }}
                                            />
                                            <span className="text-sm text-[var(--wasla-muted)]">
                                                {item.label}
                                            </span>
                                        </div>

                                        <span className="text-sm font-bold text-[var(--wasla-text)]">
                                            {formatNumber(item.count)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Booking status and places review */}
                <section className="mb-10 grid gap-5 lg:grid-cols-2">

                    <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5">
                        <h3 className="mb-5 font-bold text-[var(--wasla-text)]">
                            {isArabic ? "حالات الحجوزات" : "Booking Status"}
                        </h3>

                        <div className="space-y-5">
                            {bookingStatuses.map((item) => {
                                const Icon = item.icon;
                                const percentage = bookings.length
                                    ? (item.count / bookings.length) * 100
                                    : 0;

                                return (
                                    <div key={item.label}>
                                        <div className="mb-2 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Icon size={17} className={item.color} />
                                                <span className="text-sm text-[var(--wasla-muted)]">
                                                    {item.label}
                                                </span>
                                            </div>

                                            <span className="text-sm font-bold text-[var(--wasla-text)]">
                                                {formatNumber(item.count)}
                                            </span>
                                        </div>

                                        <div className="h-2.5 overflow-hidden rounded-full bg-[var(--wasla-border)]">
                                            <div
                                                className={`h-full rounded-full ${item.background} transition-all`}
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5">
                        <h3 className="mb-5 font-bold text-[var(--wasla-text)]">
                            {isArabic ? "مراجعة محتوى المنصة" : "Content Review"}
                        </h3>

                        <div className="flex items-center justify-between gap-4 rounded-xl bg-amber-500/10 p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                                    <Clock3 size={22} />
                                </div>

                                <div>
                                    <p className="font-semibold text-[var(--wasla-text)]">
                                        {isArabic
                                            ? "أماكن تحتاج إلى مراجعة"
                                            : "Places Awaiting Review"}
                                    </p>

                                    <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                        {isArabic
                                            ? "أماكن لم يتم اعتماد مراجعتها بعد"
                                            : "Places not yet reviewed"}
                                    </p>
                                </div>
                            </div>

                            <span className="text-2xl font-bold text-amber-500">
                                {formatNumber(placesNeedingReview)}
                            </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between rounded-xl bg-green-500/10 p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-500/15 text-green-500">
                                    <CheckCircle2 size={22} />
                                </div>

                                <div>
                                    <p className="font-semibold text-[var(--wasla-text)]">
                                        {isArabic
                                            ? "إجمالي الأماكن"
                                            : "Total Places"}
                                    </p>

                                    <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                        {isArabic
                                            ? "الأماكن الموجودة في المنصة"
                                            : "Places in the platform"}
                                    </p>
                                </div>
                            </div>

                            <span className="text-2xl font-bold text-green-500">
                                {formatNumber(places.length)}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Platform management */}
                <section>
                    <div className="mb-5">
                        <h2 className="text-lg font-bold text-[var(--wasla-text)]">
                            {isArabic ? "إدارة المنصة" : "Platform Management"}
                        </h2>

                        <p className="mt-1 text-sm text-[var(--wasla-muted)]">
                            {isArabic
                                ? "الوصول السريع إلى أقسام لوحة الإدارة."
                                : "Quick access to dashboard sections."}
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {sections.map((section) => {
                            const Icon = section.icon;

                            return (
                                <div
                                    key={section.title}
                                    className="group rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="mb-4 flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--wasla-primary)]/10 text-[var(--wasla-primary)]">
                                            <Icon size={23} />
                                        </div>

                                        <ArrowUpRight
                                            size={18}
                                            className="text-[var(--wasla-muted)] transition group-hover:text-[var(--wasla-accent)]"
                                        />
                                    </div>

                                    <h3 className="mb-2 font-bold text-[var(--wasla-text)]">
                                        {section.title}
                                    </h3>

                                    <p className="text-sm leading-6 text-[var(--wasla-muted)]">
                                        {section.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

            </div>
        </main>
    );
}

export default AdminDashboardPage;
