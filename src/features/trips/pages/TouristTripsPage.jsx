import { useEffect, useState } from "react";

import {
  Compass,
  MapPin,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";

import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";
import { useAuth } from "../../../app/contexts/AuthContext.jsx";

import { getUserBookings } from "../../bookings/services/bookingService.js";

import TripCard from "../components/TripCard";

function TouristTripsPage() {
  const { language, theme } = usePreferences();
  const { user } = useAuth();

  const isArabic = language === "ar";
  const isDark = theme === "dark";

  const [activeTab, setActiveTab] = useState("all");
  const [bookings, setBookings] = useState([]);

  // Load Current User Bookings
  useEffect(() => {
    if (!user?.id) {
      setBookings([]);
      return;
    }

    setBookings(getUserBookings(user.id));
  }, [user?.id]);

  // Current Date
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Exclude Cancelled Bookings
  const activeBookings = bookings.filter(
    (booking) =>
      String(booking.status || "").toLowerCase() !== "cancelled"
  );

  // Upcoming Trips
  const upcomingTrips = activeBookings.filter((booking) => {
    const status = String(booking.status || "").toLowerCase();

    // Pending bookings stay in Upcoming even after their date passes
    if (status === "pending") return true;

    // Confirmed bookings appear in Upcoming only before or on their date
    if (status === "confirmed") {
      if (!booking.bookingDate) return false;

      const tripDate = new Date(`${booking.bookingDate}T00:00:00`);

      if (Number.isNaN(tripDate.getTime())) return false;

      return tripDate >= today;
    }

    return false;
  });

  // Completed Trips
  const completedTrips = activeBookings.filter((booking) => {
    const status = String(booking.status || "").toLowerCase();

    if (status !== "confirmed" || !booking.bookingDate) {
      return false;
    }

    const tripDate = new Date(`${booking.bookingDate}T00:00:00`);

    if (Number.isNaN(tripDate.getTime())) return false;

    return tripDate < today;
  });


  // Selected Trips
  const filteredTrips =
    activeTab === "all"
      ? activeBookings
      : activeTab === "upcoming"
        ? upcomingTrips
        : completedTrips;

  // Tabs
  const tabs = [
    {
      value: "all",
      label: isArabic ? "الكل" : "All",
      icon: ClipboardList,
      activeBg: "#24516D",
      countBg: "#183B56",
      count: activeBookings.length,
    },
    {
      value: "upcoming",
      label: isArabic ? "الرحلات القادمة" : "Upcoming",
      icon: CalendarDays,
      activeBg: "#475569",
      countBg: "#334155",
      count: upcomingTrips.length,
    },
    {
      value: "completed",
      label: isArabic ? "الرحلات المكتملة" : "Completed",
      icon: CheckCircle2,
      activeBg: "#059669",
      countBg: "#047857",
      count: completedTrips.length,
    },
  ];

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className="mx-auto w-full max-w-7xl space-y-6"
    >
      {/* Page Header */}
      <section
        className="relative overflow-hidden rounded-2xl border p-7 shadow-lg sm:p-10"
        style={{
          background: isDark
            ? "linear-gradient(115deg, var(--wasla-surface), var(--wasla-surface-alt), var(--wasla-primary-soft))"
            : "linear-gradient(115deg, #183B56, #24516D, #E87524)",
          color: isDark ? "var(--wasla-text)" : "#ffffff",
          borderColor: "var(--wasla-border)",
        }}
      >
        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white/90">
            <Compass size={17} />

            <span>
              {isArabic
                ? "إدارة ومتابعة رحلاتك"
                : "Manage and Track Your Trips"}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {isArabic ? "رحلاتي السياحية" : "My Tourist Trips"}
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
            {isArabic
              ? "تابع رحلاتك القادمة واسترجع ذكريات رحلاتك السابقة، كل مغامراتك في مكان واحد."
              : "Keep track of your upcoming trips and revisit your past adventures, all in one place."}
          </p>
        </div>

        {/* Decorative Elements */}
        <div className="pointer-events-none absolute -bottom-24 -end-10 h-56 w-56 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -bottom-16 -end-2 h-40 w-40 rounded-full border border-white/10" />

        <MapPin
          size={100}
          className="pointer-events-none absolute bottom-5 opacity-10"
          style={{ insetInlineEnd: "12%" }}
        />
      </section>

      {/* Trips Tabs */}
      <section className="flex flex-wrap items-center gap-2 border-b border-[var(--wasla-border)] pb-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200"
              style={{
                backgroundColor: isActive
                  ? tab.activeBg
                  : "transparent",
                color: isActive
                  ? "#ffffff"
                  : "var(--wasla-muted)",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor =
                    `${tab.activeBg}25`;
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor =
                    "transparent";
                }
              }}
            >
              <Icon size={17} />

              <span>{tab.label}</span>

              <span
                className="rounded-full px-2 py-0.5 text-xs font-bold"
                style={{
                  backgroundColor: tab.countBg,
                  color: "#ffffff",
                }}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </section>

      {/* Trips List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[var(--wasla-text)]">
            {activeTab === "all"
              ? isArabic
                ? "كل الرحلات"
                : "All Trips"
              : activeTab === "upcoming"
                ? isArabic
                  ? "الرحلات القادمة"
                  : "Upcoming Trips"
                : isArabic
                  ? "الرحلات المكتملة"
                  : "Completed Trips"}
          </h2>

          <span className="rounded-full bg-[var(--wasla-primary-soft)] px-3 py-1 text-sm font-semibold text-[var(--wasla-primary)]">
            {filteredTrips.length} {isArabic ? "رحلات" : "Trips"}
          </span>
        </div>

        {filteredTrips.length > 0 ? (
          <div className="space-y-4">
            {filteredTrips.map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                isArabic={isArabic}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--wasla-primary-soft)] text-[var(--wasla-primary)]">
              <CalendarDays size={30} />
            </div>

            <h3 className="text-lg font-bold text-[var(--wasla-text)]">
              {isArabic ? "لا توجد رحلات" : "No Trips Found"}
            </h3>

            <p className="mt-2 text-sm text-[var(--wasla-muted)]">
              {isArabic
                ? "لا توجد رحلات في هذا القسم حاليًا."
                : "There are no trips in this section yet."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default TouristTripsPage;
