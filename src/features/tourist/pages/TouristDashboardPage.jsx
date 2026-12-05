import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  CalendarDays,
  Compass,
  Heart,
  Ticket,
  CheckCircle2,
  ArrowUpRight,
  Plane,
  TrendingUp,
  CalendarCheck,
  ChartNoAxesCombined,
  ChartPie,
  ClipboardList,
  Star,
  UserRound,
  CalendarX,
} from "lucide-react";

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
  Legend,
} from "recharts";

import { useAuth } from "../../../app/contexts/AuthContext.jsx";
import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";

import { getUserBookings } from "../../bookings/services/bookingService.js";
import { getFavorites } from "../../places/services/favoritesService.js";

import placesData from "../../../data/places-with-images.json";
import guidesData from "../../../data/guides/guides.json";


// Number Helper

function formatNumber(value, isArabic) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  return new Intl.NumberFormat(isArabic ? "ar-EG" : "en-US").format(
    Number(value),
  );
}

// Date Helpers

function parseBookingDate(value) {
  if (!value) return null;

  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  const date = dateOnly
    ? new Date(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3]),
      )
    : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function getMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatDate(date, language) {
  if (!date) return "-";

  return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getStatus(status) {
  return String(status || "")
    .toLowerCase()
    .trim();
}

// Tourist Dashboard

function TouristDashboardPage() {
  const navigate = useNavigate();

  const { user } = useAuth();
  const { language, theme } = usePreferences();

  const isDark = theme === "dark";
  const isArabic = language === "ar";

  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [period, setPeriod] = useState("6M");
  const [loading, setLoading] = useState(true);

  // Get Localized Booking Name

  const getBookingName = (booking) => {
    if (!booking) {
      return isArabic ? "رحلة سياحية" : "Tour";
    }

    const itemType = String(booking.itemType || "")
      .trim()
      .toLowerCase();

    const itemId = String(booking.itemId ?? "").trim();

    const isGuide =
      itemType === "guide" ||
      itemType === "tour-guide" ||
      itemType === "tourguide";

    const data = isGuide ? guidesData : placesData;

    const selectedItem = data.find(
      (item) => String(item.id).trim() === itemId,
    );

    if (selectedItem) {
      if (isArabic) {
        return (
          selectedItem.nameAr ||
          selectedItem.nameEn ||
          booking.itemName ||
          "رحلة سياحية"
        );
      }

      return (
        selectedItem.nameEn ||
        selectedItem.nameAr ||
        booking.itemName ||
        "Tour"
      );
    }

    return booking.itemName || (isArabic ? "رحلة سياحية" : "Tour");
  };

  // Translations

  const t = {
    hello: isArabic ? "مرحباً" : "Welcome",
    traveler: isArabic ? "مسافرنا" : "Traveler",

    welcomeDescription: isArabic
      ? "تابع رحلاتك وحجوزاتك واكتشف مغامرتك القادمة."
      : "Track your trips, manage your bookings, and discover your next adventure.",

    travelSpace: isArabic
      ? "مساحة رحلاتك ومغامراتك"
      : "Your Travel & Adventure Space",

    nextAdventure: isArabic
      ? "رحلتك القادمة تبدأ من هنا! تابع حجوزاتك، واكتشف أماكن جديدة، واستمتع بتجارب سياحية لا تُنسى."
      : "Your next adventure starts here! Track your bookings, discover new destinations, and enjoy unforgettable travel experiences.",

    upcomingAdventures: isArabic ? "مغامراتك القادمة" : "UPCOMING ADVENTURES",
    waitingTrips: isArabic ? "رحلات بانتظارك" : "Trips waiting for you",

    overview: isArabic ? "نظرة عامة على رحلاتي" : "My Travel Overview",

    totalBookings: isArabic ? "إجمالي الحجوزات" : "Total Bookings",
    completedTrips: isArabic ? "الرحلات المكتملة" : "Completed Trips",
    upcomingTrips: isArabic ? "الرحلات القادمة" : "Upcoming Trips",
    favoritePlaces: isArabic ? "الأماكن المفضلة" : "Favorite Places",

    analytics: isArabic ? "تحليلات السفر" : "Travel Analytics",

    analyticsDescription: isArabic
      ? "تابع نشاطك السياحي وحجوزاتك."
      : "Track your travel activity and booking history.",

    bookingActivity: isArabic ? "نشاط الحجوزات" : "Booking Activity",

    bookingActivityDescription: isArabic
      ? "توزيع حجوزاتك حسب شهر الرحلة."
      : "Your booking distribution by scheduled month.",

    bookings: isArabic ? "الحجوزات" : "Bookings",
    confirmed: isArabic ? "مؤكد" : "Confirmed",
    pending: isArabic ? "قيد الانتظار" : "Pending",
    rejected: isArabic ? "مرفوض" : "Rejected",
    cancelled: isArabic ? "ملغي" : "Cancelled",
    expired: isArabic ? "منتهي الصلاحية" : "Expired",

    bookingStatus: isArabic ? "حالة الحجوزات" : "Booking Status",

    bookingStatusDescription: isArabic
      ? "توزيع حجوزاتك حسب الحالة."
      : "Distribution of your booking requests by status.",

    noBookings: isArabic
      ? "لا توجد حجوزات في هذه الفترة."
      : "No bookings in this period.",

    noStatus: isArabic
      ? "لا توجد بيانات للحجوزات حتى الآن."
      : "No booking status data available yet.",

    noUpcoming: isArabic
      ? "لا توجد رحلات قادمة حتى الآن."
      : "No upcoming trips yet.",

    recentBookings: isArabic ? "أحدث الحجوزات" : "Recent Bookings",

    noRecent: isArabic
      ? "لم تقم بأي حجوزات حتى الآن."
      : "You haven't made any bookings yet.",

    explore: isArabic ? "اكتشف الوجهات" : "Explore Destinations",
    viewAll: isArabic ? "عرض الكل" : "View All",
    viewAllTrips: isArabic ? "عرض كل الرحلات" : "View All Trips",

    loading: isArabic ? "جاري تحميل البيانات..." : "Loading data...",

    bookingDate: isArabic ? "تاريخ الرحلة" : "Trip Date",
    tripType: isArabic ? "نوع الرحلة" : "Trip Type",
    trip: isArabic ? "رحلة سياحية" : "Tour",
    tripToday: isArabic ? "الرحلة اليوم" : "Trip is today",
    dateUnavailable: isArabic ? "التاريخ غير متاح" : "Date unavailable",
    daysLeft: isArabic ? "يوم متبقي" : "days left",

    bookingManagement: isArabic ? "إدارة الحجوزات" : "BOOKING MANAGEMENT",

    recentBookingsDescription: isArabic
      ? "تابع أحدث حجوزاتك وحالتها."
      : "Keep track of your latest bookings and their status.",

    myProfile: isArabic ? "ملفي الشخصي" : "My Profile",

    myProfileDescription: isArabic
      ? "عرض وتعديل بياناتك الشخصية"
      : "View and update your personal information",

    myBookings: isArabic ? "حجوزاتي" : "My Bookings",

    myBookingsDescription: isArabic
      ? "تابع حجوزاتك وحالاتها."
      : "Manage and track your bookings.",

    myTrips: isArabic ? "رحلاتي" : "My Trips",

    myTripsDescription: isArabic
      ? "تابع رحلاتك القادمة والمكتملة."
      : "View your upcoming and completed trips.",

    favorites: isArabic ? "المفضلة" : "Favorites",

    favoritesDescription: isArabic
      ? "اعرض الأماكن والخدمات المحفوظة."
      : "View your saved places and services.",

    myReviews: isArabic ? "تقييماتي" : "My Reviews",

    myReviewsDescription: isArabic
      ? "اعرض التقييمات والآراء التي أضفتها."
      : "View the reviews and ratings you have shared.",

    quickAccess: isArabic ? "الوصول السريع" : "QUICK ACCESS",

    currency: isArabic ? "ج.م" : "EGP",

    unknownStatus: isArabic ? "غير محدد" : "Unknown",
    unknownType: isArabic ? "غير محدد" : "Unspecified",
  };

  // Load Current User Data

  useEffect(() => {
    if (!user?.id) {
      setBookings([]);
      setFavorites([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const userBookings = getUserBookings(user.id);
      const userFavorites = getFavorites(user.id);

      setBookings(Array.isArray(userBookings) ? userBookings : []);
      setFavorites(Array.isArray(userFavorites) ? userFavorites : []);
    } catch (error) {
      console.error("Failed to load tourist dashboard:", error);

      setBookings([]);
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Today

  const today = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);

  // Statistics

  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter(
    (booking) => getStatus(booking.status) === "confirmed",
  ).length;

  const pendingBookings = bookings.filter(
    (booking) => getStatus(booking.status) === "pending",
  ).length;

  const rejectedBookings = bookings.filter(
    (booking) => getStatus(booking.status) === "rejected",
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => getStatus(booking.status) === "cancelled",
  ).length;

  const expiredBookings = bookings.filter(
    (booking) => getStatus(booking.status) === "expired",
  ).length;

  const completedTrips = bookings.filter((booking) => {
    const date = parseBookingDate(booking.bookingDate);

    return getStatus(booking.status) === "confirmed" && date && date < today;
  }).length;

  const upcomingTrips = bookings.filter((booking) => {
    const date = parseBookingDate(booking.bookingDate);
    const status = getStatus(booking.status);

    return date && date >= today && ["confirmed", "pending"].includes(status);
  }).length;

  // Format Booking Status

  const getStatusLabel = (status) => {
    const value = getStatus(status);

    const labels = {
      confirmed: t.confirmed,
      pending: t.pending,
      rejected: t.rejected,
      cancelled: t.cancelled,
      expired: t.expired,
    };

    return labels[value] || t.unknownStatus;
  };

  // Format Trip Type

  const getTripTypeLabel = (type) => {
    if (!type) return t.trip;

    const value = String(type).toLowerCase().trim();

    const types = {
      tour: isArabic ? "جولة سياحية" : "Tour",
      guide: isArabic ? "مرشد سياحي" : "Tour Guide",
      trip: isArabic ? "رحلة" : "Trip",
      place: isArabic ? "مكان سياحي" : "Place",
      service: isArabic ? "خدمة" : "Service",
      hotel: isArabic ? "فندق" : "Hotel",
      restaurant: isArabic ? "مطعم" : "Restaurant",
      activity: isArabic ? "نشاط سياحي" : "Activity",
    };

    return types[value] || type;
  };

  // Booking Activity Chart

  const bookingActivity = useMemo(() => {
    const monthsCount = period === "3M" ? 3 : period === "6M" ? 6 : 12;

    const months = [];

    for (let i = monthsCount - 1; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);

      const key = getMonthKey(date);

      months.push({
        key,
        month: new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-US", {
          month: "short",
        }).format(date),
        bookings: 0,
        confirmed: 0,
      });
    }

    const monthMap = new Map(months.map((month) => [month.key, month]));

    bookings.forEach((booking) => {
      const date = parseBookingDate(booking.bookingDate);

      if (!date) return;

      const key = getMonthKey(date);
      const month = monthMap.get(key);

      if (!month) return;

      month.bookings += 1;

      if (getStatus(booking.status) === "confirmed") {
        month.confirmed += 1;
      }
    });

    return months;
  }, [bookings, period, isArabic, today]);

  // Booking Status Chart

  const statusData = [
    {
      name: t.confirmed,
      value: confirmedBookings,
      color: "#16A36A",
    },
    {
      name: t.pending,
      value: pendingBookings,
      color: "#E6A23C",
    },
    {
      name: t.rejected,
      value: rejectedBookings,
      color: "#DC5656",
    },
    {
      name: t.cancelled,
      value: cancelledBookings,
      color: "#8B95A5",
    },
    {
      name: t.expired,
      value: expiredBookings,
      color: "#9333EA",
    },
  ].filter((item) => item.value > 0);

  // Upcoming Bookings

  const upcomingBookings = useMemo(() => {
    return bookings
      .filter((booking) => {
        const date = parseBookingDate(booking.bookingDate);
        const status = getStatus(booking.status);

        return (
          date && date >= today && ["confirmed", "pending"].includes(status)
        );
      })
      .sort(
        (a, b) =>
          parseBookingDate(a.bookingDate) - parseBookingDate(b.bookingDate),
      )
      .slice(0, 3);
  }, [bookings, today]);

  // Recent Bookings

  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5);
  }, [bookings]);

  // Remaining Days

  const getRemainingDays = (bookingDate) => {
    const tripDate = parseBookingDate(bookingDate);

    if (!tripDate) return null;

    tripDate.setHours(0, 0, 0, 0);

    return Math.max(
      0,
      Math.ceil((tripDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
    );
  };

  // Status Badge

  const getStatusBadge = (status) => {
    const value = getStatus(status);

    const styles = {
      confirmed:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",

      pending:
        "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",

      rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",

      cancelled:
        "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",

      expired:
        "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    };

    return (
      <span
        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
          styles[value] ||
          "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
        }`}
      >
        {getStatusLabel(status)}
      </span>
    );
  };

  // Statistics Cards

  const stats = [
    {
      title: t.totalBookings,
      value: totalBookings,
      icon: Ticket,
      color:
        "bg-orange-100 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400",
    },
    {
      title: t.completedTrips,
      value: completedTrips,
      icon: CheckCircle2,
      color:
        "bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400",
    },
    {
      title: t.upcomingTrips,
      value: upcomingTrips,
      icon: CalendarCheck,
      color: "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    },
    {
      title: t.favoritePlaces,
      value: favorites.length,
      icon: Heart,
      color: "bg-pink-100 text-pink-600 dark:bg-pink-500/10 dark:text-pink-400",
    },
  ];

  // Render

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="mx-auto min-h-screen w-full max-w-7xl space-y-6 bg-[var(--wasla-background)]"
    >
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Dashboard Header */}

        <section
          className="relative overflow-hidden rounded-2xl p-6 shadow-lg sm:p-8 lg:p-10"
          style={{
            background: isDark
              ? `linear-gradient(
                  115deg,
                  var(--wasla-surface) 0%,
                  var(--wasla-surface-alt) 55%,
                  var(--wasla-primary-soft) 150%
                )`
              : `linear-gradient(
                  115deg,
                  var(--wasla-primary) 0%,
                  var(--wasla-primary-dark) 55%,
                  var(--wasla-accent-dark) 150%
                )`,
            color: isDark ? "var(--wasla-text)" : "#ffffff",
            border: "1px solid var(--wasla-border)",
          }}
        >
          <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white/90">
                <Compass size={17} />
                <span>{t.travelSpace}</span>
              </div>

              <div className="flex items-center gap-3">
                <Plane size={32} className="shrink-0 text-[#FFB17F]" />

                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {t.hello}، {user?.name || t.traveler}
                </h1>
              </div>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
                {t.nextAdventure}
              </p>
            </div>

            {/* Upcoming Trips Count */}

            <div className="flex min-w-0 items-center gap-4 self-start rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm lg:min-w-[280px] lg:self-auto">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/10">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFB17F]">
                  <CalendarCheck size={30} className="text-[#FFB17F]" />
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <p className="whitespace-nowrap text-xs font-bold uppercase tracking-wider text-white/70">
                  {t.upcomingAdventures}
                </p>

                <h2 className="mt-2 text-3xl font-extrabold">
                  {loading ? "..." : formatNumber(upcomingTrips, isArabic)}
                </h2>

                <p className="mt-1 text-xs text-white/70">{t.waitingTrips}</p>
              </div>
            </div>
          </div>

          {/* Decorative Circles */}

          <div className="pointer-events-none absolute -bottom-24 -end-10 h-56 w-56 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-16 -end-2 h-40 w-40 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -top-20 -end-24 h-64 w-64 rounded-full border border-white/10" />
        </section>

        {/* Statistics */}

        <section>
          <div className="mb-5">
            <h2 className="text-xl font-black text-[var(--wasla-text)]">
              {t.overview}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                    >
                      <Icon size={23} />
                    </div>

                    <TrendingUp
                      size={19}
                      className="text-[var(--wasla-muted)]"
                    />
                  </div>

                  <p className="mt-5 text-sm text-[var(--wasla-muted)]">
                    {stat.title}
                  </p>

                  <p className="mt-2 text-3xl font-black text-[var(--wasla-text)]">
                    {loading ? "..." : formatNumber(stat.value, isArabic)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Analytics */}

        <section>
          <div className="mb-5">
            <h2 className="text-xl font-black text-[var(--wasla-text)]">
              {t.analytics}
            </h2>

            <p className="mt-1 text-sm text-[var(--wasla-muted)]">
              {t.analyticsDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Booking Activity */}

            <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 sm:p-6">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E99545]/10">
                      <ChartNoAxesCombined
                        size={20}
                        className="text-[#E99545]"
                      />
                    </div>

                    <h3 className="font-bold text-[var(--wasla-text)]">
                      {t.bookingActivity}
                    </h3>
                  </div>

                  <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                    {t.bookingActivityDescription}
                  </p>
                </div>

                <div className="flex gap-1 rounded-lg bg-[var(--wasla-background)] p-1">
                  {["3M", "6M", "1Y"].map((item) => {
                    const periodLabel = {
                      "3M": isArabic ? "٣ شهور" : "3M",
                      "6M": isArabic ? "٦ شهور" : "6M",
                      "1Y": isArabic ? "سنة" : "1Y",
                    };

                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setPeriod(item)}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                          period === item
                            ? "bg-[#59643b] text-white"
                            : "text-[var(--wasla-muted)] hover:text-[var(--wasla-text)]"
                        }`}
                      >
                        {periodLabel[item]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="h-[280px] w-full">
                {!loading && bookings.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 text-[var(--wasla-muted)]">
                    <CalendarDays size={36} />
                    <p className="text-sm">{t.noBookings}</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={bookingActivity}
                      margin={{
                        top: 10,
                        right: 5,
                        left: isArabic ? 0 : -20,
                        bottom: 0,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="var(--wasla-border)"
                      />

                      <XAxis
                        dataKey="month"
                        tick={{
                          fill: "var(--wasla-muted)",
                          fontSize: 12,
                        }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        allowDecimals={false}
                        tick={{
                          fill: "var(--wasla-muted)",
                          fontSize: 12,
                        }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(value) => formatNumber(value, isArabic)}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "var(--wasla-surface)",
                          border: "1px solid var(--wasla-border)",
                          borderRadius: "12px",
                          color: "var(--wasla-text)",
                        }}
                        formatter={(value) => formatNumber(value, isArabic)}
                      />

                      <Legend
                        wrapperStyle={{
                          fontSize: "12px",
                          paddingTop: "12px",
                        }}
                      />

                      <Bar
                        dataKey="bookings"
                        name={t.bookings}
                        fill="#E99545"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={35}
                      />

                      <Bar
                        dataKey="confirmed"
                        name={t.confirmed}
                        fill="#59643b"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={35}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Booking Status */}

            <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 sm:p-6">
              <div className="mb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#59643b]/10">
                    <ChartPie size={20} className="text-[#59643b]" />
                  </div>

                  <h3 className="font-bold text-[var(--wasla-text)]">
                    {t.bookingStatus}
                  </h3>
                </div>

                <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                  {t.bookingStatusDescription}
                </p>
              </div>

              {loading ? (
                <div className="flex h-[280px] items-center justify-center text-sm text-[var(--wasla-muted)]">
                  {t.loading}
                </div>
              ) : totalBookings === 0 ? (
                <div className="flex h-[280px] flex-col items-center justify-center gap-3 text-[var(--wasla-muted)]">
                  <Ticket size={36} />
                  <p className="text-sm">{t.noStatus}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
                  <div className="relative h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={95}
                          paddingAngle={4}
                          stroke="none"
                        >
                          {statusData.map((item) => (
                            <Cell key={item.name} fill={item.color} />
                          ))}
                        </Pie>

                        <Tooltip
                          contentStyle={{
                            background: "var(--wasla-surface)",
                            border: "1px solid var(--wasla-border)",
                            borderRadius: "12px",
                          }}
                          formatter={(value) => formatNumber(value, isArabic)}
                        />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-black text-[var(--wasla-text)]">
                        {formatNumber(totalBookings, isArabic)}
                      </span>

                      <span className="text-xs text-[var(--wasla-muted)]">
                        {t.totalBookings}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {statusData.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{
                              backgroundColor: item.color,
                            }}
                          />

                          <span className="text-sm text-[var(--wasla-muted)]">
                            {item.name}
                          </span>
                        </div>

                        <span className="font-bold text-[var(--wasla-text)]">
                          {formatNumber(item.value, isArabic)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Upcoming Adventures */}

        <section className="w-full">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#F28A38]">
                <CalendarDays size={17} />
                {t.upcomingAdventures}
              </div>

              <h2 className="text-2xl font-extrabold text-[var(--wasla-text)]">
                {isArabic ? "مغامراتك القادمة" : "Your Upcoming Adventures"}
              </h2>

              <p className="mt-1 text-sm text-[var(--wasla-muted)]">
                {isArabic
                  ? "استعد لرحلاتك وتجاربك القادمة."
                  : "Get ready for your upcoming trips and experiences."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/dashboard/tourist/trips")}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[var(--wasla-primary)] transition hover:opacity-75"
            >
              <span>{t.viewAllTrips}</span>

              <ArrowUpRight
                size={16}
                className={isArabic ? "rotate-[-90deg]" : ""}
              />
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-5 py-12 text-center">
              <p className="text-sm text-[var(--wasla-muted)]">{t.loading}</p>
            </div>
          ) : upcomingBookings.length > 0 ? (
            <div className="grid w-full grid-cols-1 gap-4">
              {upcomingBookings.map((booking) => {
                const date = parseBookingDate(booking.bookingDate);
                const remainingDays = getRemainingDays(booking.bookingDate);

                return (
                  <article
                    key={booking.id}
                    dir={isArabic ? "rtl" : "ltr"}
                    className="group flex w-full flex-col overflow-hidden rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:flex-row"
                  >
                    {/* Image */}

                    <div className="relative h-44 w-full shrink-0 overflow-hidden bg-[#102B40] sm:h-auto sm:w-[25%]">
                      {booking.itemImage ? (
                        <img
                          src={booking.itemImage}
                          alt={getBookingName(booking)}
                          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full min-h-44 w-full items-center justify-center bg-[#59643b]/10 text-[#59643b]">
                          <Compass size={45} />
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 to-transparent" />
                    </div>

                    {/* Content */}

                    <div className="flex min-w-0 flex-1 flex-col justify-between p-5 sm:p-6">

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xl font-extrabold text-[var(--wasla-text)]">
                          {getBookingName(booking)}
                        </h3>

                        {getStatusBadge(booking.status)}
                      </div>

                      {/* Trip Details */}

                      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex items-center gap-2 text-sm text-[var(--wasla-muted)]">
                          <CalendarDays
                            size={17}
                            className="shrink-0 text-[#F28A38]"
                          />

                          <span>{formatDate(date, language)}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-[var(--wasla-muted)]">
                          <Compass
                            size={17}
                            className="shrink-0 text-[#F28A38]"
                          />

                          <span>{getTripTypeLabel(booking.itemType)}</span>
                        </div>
                      </div>

                      {/* Remaining Days */}

                      <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--wasla-border)] pt-4">
                        <div className="flex items-center gap-2 rounded-xl bg-[#F28A38]/10 px-3 py-2">
                          <CalendarDays size={17} className="text-[#F28A38]" />

                          <span className="text-sm font-bold text-[#E87927]">
                            {remainingDays === null
                              ? t.dateUnavailable
                              : remainingDays === 0
                                ? t.tripToday
                                : `${isArabic ? "متبقي" : ""} ${formatNumber(remainingDays, isArabic)} ${t.daysLeft}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-5 py-12 text-center">
              <Compass
                size={35}
                className="mx-auto text-[var(--wasla-muted)]"
              />

              <h3 className="mt-4 font-bold text-[var(--wasla-text)]">
                {t.noUpcoming}
              </h3>

              <p className="mt-2 text-sm text-[var(--wasla-muted)]">
                {t.welcomeDescription}
              </p>
            </div>
          )}
        </section>

        <section className="grid items-stretch gap-6 xl:grid-cols-[1.35fr_0.85fr]">
          {/* RECENT BOOKINGS */}

          <div className="h-full rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm sm:p-6">
            {/* Header */}

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#F28A38]">
                  <Ticket size={17} />
                  {t.bookingManagement}
                </div>

                <h2 className="text-xl font-extrabold text-[var(--wasla-text)]">
                  {t.recentBookings}
                </h2>

                <p className="mt-1 text-sm text-[var(--wasla-muted)]">
                  {t.recentBookingsDescription}
                </p>
              </div>

              <Link
                to="/dashboard/tourist/trips"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#E87927] transition hover:underline"
              >
                {t.viewAll}
                <ArrowUpRight
                  size={16}
                  className={isArabic ? "rotate-[-90deg]" : ""}
                />
              </Link>
            </div>

            {/* Bookings List */}

            <div className="space-y-3">
              {loading ? (
                <div className="py-10 text-center text-sm text-[var(--wasla-muted)]">
                  {t.loading}
                </div>
              ) : recentBookings.length > 0 ? (
                recentBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="grid grid-cols-[minmax(0,1fr)_150px] items-center gap-4 rounded-xl border border-[var(--wasla-border)] p-4 transition duration-200 hover:border-[#F28A38]/40 hover:bg-[var(--wasla-background)]"
                  >
                    {/* Booking Name */}

                    <div className="flex min-w-0 items-center gap-3">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#F28A38]/10 text-[#E87927]">
                        <Compass size={20} />
                      </div>

                      <div className="min-w-0 w-full">
                        <p className="truncate font-bold text-[var(--wasla-text)]">
                          {getBookingName(booking)}
                        </p>

                        <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                          {formatDate(
                            parseBookingDate(booking.bookingDate),
                            language,
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Price + Status */}

                    <div className="flex min-w-0 items-end gap-2">
                      <span className="whitespace-nowrap text-sm font-bold text-[var(--wasla-text)]">
                        {formatNumber(booking.totalPrice, isArabic)}{" "}
                        {t.currency}
                      </span>

                      {getStatusBadge(booking.status)}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-[var(--wasla-border)] py-10 text-center">
                  <Ticket
                    size={30}
                    className="mx-auto text-[var(--wasla-muted)]"
                  />

                  <p className="mt-3 text-sm text-[var(--wasla-muted)]">
                    {t.noRecent}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* QUICK ACCESS */}

          <div className="flex h-full flex-col rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm sm:p-6">
            {/* Header */}

            <div className="mb-5">
              <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#F28A38]">
                <Compass size={17} />
                {t.quickAccess}
              </div>

              <h2 className="text-xl font-extrabold text-[var(--wasla-text)]">
                {isArabic
                  ? "كل ما تحتاجه في مكان واحد"
                  : "Everything in One Place"}
              </h2>

              <p className="mt-1 text-sm text-[var(--wasla-muted)]">
                {isArabic
                  ? "انتقل بسرعة إلى خدماتك وحسابك."
                  : "Quickly access your travel activities."}
              </p>
            </div>

            {/* Quick Links */}

            <div className="space-y-3">
              {/* My Profile */}

              <Link
                to="/dashboard/tourist/profile"
                className="group flex items-center gap-4 rounded-xl border border-[var(--wasla-border)] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[#F28A38]/50 hover:shadow-md"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <UserRound size={22} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-[var(--wasla-text)]">
                    {t.myProfile}
                  </span>

                  <span className="mt-1 block text-xs text-[var(--wasla-muted)]">
                    {t.myProfileDescription}
                  </span>
                </span>

                <ArrowUpRight
                  size={18}
                  className={`shrink-0 text-[var(--wasla-muted)] transition group-hover:-translate-y-1 group-hover:text-[#F28A38] ${
                    isArabic
                      ? "group-hover:-translate-x-1"
                      : "group-hover:translate-x-1"
                  }`}
                />
              </Link>

              {/* My Bookings */}

              <Link
                to="/dashboard/tourist/bookings"
                className="group flex items-center gap-4 rounded-xl border border-[var(--wasla-border)] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[#F28A38]/50 hover:shadow-md"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <ClipboardList size={22} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-[var(--wasla-text)]">
                    {t.myBookings}
                  </span>

                  <span className="mt-1 block text-xs text-[var(--wasla-muted)]">
                    {t.myBookingsDescription}
                  </span>
                </span>

                <ArrowUpRight
                  size={18}
                  className={`shrink-0 text-[var(--wasla-muted)] transition group-hover:-translate-y-1 group-hover:text-[#F28A38] ${
                    isArabic
                      ? "group-hover:-translate-x-1"
                      : "group-hover:translate-x-1"
                  }`}
                />
              </Link>

              {/* My Trips */}

              <Link
                to="/dashboard/tourist/trips"
                className="group flex items-center gap-4 rounded-xl border border-[var(--wasla-border)] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[#F28A38]/50 hover:shadow-md"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                  <Plane size={22} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-[var(--wasla-text)]">
                    {t.myTrips}
                  </span>

                  <span className="mt-1 block text-xs text-[var(--wasla-muted)]">
                    {t.myTripsDescription}
                  </span>
                </span>

                <ArrowUpRight
                  size={18}
                  className={`shrink-0 text-[var(--wasla-muted)] transition group-hover:-translate-y-1 group-hover:text-[#F28A38] ${
                    isArabic
                      ? "group-hover:-translate-x-1"
                      : "group-hover:translate-x-1"
                  }`}
                />
              </Link>

              {/* Favorites */}

              <Link
                to="/dashboard/tourist/favorites"
                className="group flex items-center gap-4 rounded-xl border border-[var(--wasla-border)] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[#F28A38]/50 hover:shadow-md"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-pink-100 text-pink-600 dark:bg-pink-500/10 dark:text-pink-400">
                  <Heart size={22} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-[var(--wasla-text)]">
                    {t.favorites}
                  </span>

                  <span className="mt-1 block text-xs text-[var(--wasla-muted)]">
                    {t.favoritesDescription}
                  </span>
                </span>

                <ArrowUpRight
                  size={18}
                  className={`shrink-0 text-[var(--wasla-muted)] transition group-hover:-translate-y-1 group-hover:text-[#F28A38] ${
                    isArabic
                      ? "group-hover:-translate-x-1"
                      : "group-hover:translate-x-1"
                  }`}
                />
              </Link>

              {/* My Reviews */}

              <Link
                to="/dashboard/tourist/reviews"
                className="group flex items-center gap-4 rounded-xl border border-[var(--wasla-border)] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[#F28A38]/50 hover:shadow-md"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                  <Star size={22} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-[var(--wasla-text)]">
                    {t.myReviews}
                  </span>

                  <span className="mt-1 block text-xs text-[var(--wasla-muted)]">
                    {t.myReviewsDescription}
                  </span>
                </span>

                <ArrowUpRight
                  size={18}
                  className={`shrink-0 text-[var(--wasla-muted)] transition group-hover:-translate-y-1 group-hover:text-[#F28A38] ${
                    isArabic
                      ? "group-hover:-translate-x-1"
                      : "group-hover:translate-x-1"
                  }`}
                />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default TouristDashboardPage;
