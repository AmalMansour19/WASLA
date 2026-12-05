import { useEffect, useMemo, useState } from "react";

import {
  Compass,
  MapPin,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Search,
  ChevronDown,
  CalendarX,
} from "lucide-react";

import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";
import { useAuth } from "../../../app/contexts/AuthContext.jsx";

import { getUserBookings } from "../../bookings/services/bookingService.js";

import TripCard from "../components/TripCard";

// Normalize booking status
function getStatus(status) {
  return String(status || "").trim().toLowerCase();
}

// Parse date-only values using local time
function parseBookingDate(value) {
  if (!value) return null;

  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  const date = dateOnly
    ? new Date(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3])
      )
    : new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  date.setHours(0, 0, 0, 0);

  return date;
}

function TouristTripsPage() {
  const { language, theme } = usePreferences();
  const { user } = useAuth();

  const isArabic = language === "ar";
  const isDark = theme === "dark";

  // Format numbers according to selected language
  const formatNumber = (value) => {
    return new Intl.NumberFormat(
      isArabic ? "ar-EG" : "en-US"
    ).format(Number(value) || 0);
  };

  const [activeTab, setActiveTab] = useState("all");
  const [bookings, setBookings] = useState([]);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");

  // Dropdowns
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);

  // Load Current User Bookings
  useEffect(() => {
    if (!user?.id) {
      setBookings([]);
      return;
    }

    const userBookings = getUserBookings(user.id);

    setBookings(Array.isArray(userBookings) ? userBookings : []);
  }, [user?.id]);

  // Current Date
  const today = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);

  // Exclude Cancelled Bookings
  // Expired bookings remain visible in All and Expired tabs
  const activeBookings = bookings.filter(
    (booking) => getStatus(booking.status) !== "cancelled"
  );

  // Upcoming Trips
  const upcomingTrips = activeBookings.filter((booking) => {
    const status = getStatus(booking.status);

    // Pending bookings stay upcoming until they expire
    if (status === "pending") return true;

    // Confirmed bookings appear before or on their trip date
    if (status === "confirmed") {
      const tripDate = parseBookingDate(booking.bookingDate);

      return tripDate !== null && tripDate >= today;
    }

    return false;
  });

  // Completed Trips
  const completedTrips = activeBookings.filter((booking) => {
    const status = getStatus(booking.status);

    if (status !== "confirmed") return false;

    const tripDate = parseBookingDate(booking.bookingDate);

    return tripDate !== null && tripDate < today;
  });

  // Expired Trips
  const expiredTrips = activeBookings.filter(
    (booking) => getStatus(booking.status) === "expired"
  );

  // Selected Trips
  const selectedTrips =
    activeTab === "all"
      ? activeBookings
      : activeTab === "upcoming"
        ? upcomingTrips
        : activeTab === "completed"
          ? completedTrips
          : expiredTrips;

  // Search, Type Filter and Sorting
  const filteredTrips = selectedTrips
    .filter((trip) => {
      const searchableText = String(
        trip.itemName || ""
      ).toLowerCase();

      const matchesSearch = searchableText.includes(
        searchTerm.trim().toLowerCase()
      );

      const matchesType =
        typeFilter === "all" ||
        String(trip.itemType || "").toLowerCase() === typeFilter;

      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      const dateA = parseBookingDate(a.bookingDate)?.getTime() || 0;
      const dateB = parseBookingDate(b.bookingDate)?.getTime() || 0;

      return sortOrder === "latest"
        ? dateB - dateA
        : dateA - dateB;
    });

  // Tabs
  const tabs = [
    {
      value: "all",
      label: isArabic ? "الكل" : "All",
      icon: ClipboardList,
      activeBg: "#475569",
      countBg: "#334155",
      count: activeBookings.length,
    },
    {
      value: "upcoming",
      label: isArabic ? "الرحلات القادمة" : "Upcoming",
      icon: CalendarDays,
      activeBg: "#d97706",
      countBg: "#92400e",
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
    {
      value: "expired",
      label: isArabic ? "الرحلات المنتهية" : "Expired",
      icon: CalendarX,
      activeBg: "#9333EA",
      countBg: "#6b21a8",
      count: expiredTrips.length,
    },
  ];

  // Type Dropdown Options
  const typeOptions = [
    {
      value: "all",
      label: isArabic ? "كل الرحلات" : "All Trips",
    },
    {
      value: "place",
      label: isArabic ? "الأماكن السياحية" : "Tourist Places",
    },
    {
      value: "guide",
      label: isArabic ? "المرشدون السياحيون" : "Tour Guides",
    },
  ];

  // Sort Dropdown Options
  const sortOptions = [
    {
      value: "latest",
      label: isArabic
        ? "التاريخ: الأحدث أولاً"
        : "Date: Latest First",
    },
    {
      value: "oldest",
      label: isArabic
        ? "التاريخ: الأقدم أولاً"
        : "Date: Oldest First",
    },
  ];

  const selectedOptionStyle = isDark
    ? "bg-orange-500/20 text-orange-400"
    : "bg-orange-100 text-orange-700";

  const selectedTypeLabel = typeOptions.find(
    (option) => option.value === typeFilter
  )?.label;

  const selectedSortLabel = sortOptions.find(
    (option) => option.value === sortOrder
  )?.label;

  // Page Heading Based on Active Tab
  const activeTabTitle = {
    all: isArabic ? "كل الرحلات" : "All Trips",
    upcoming: isArabic ? "الرحلات القادمة" : "Upcoming Trips",
    completed: isArabic ? "الرحلات المكتملة" : "Completed Trips",
    expired: isArabic ? "الرحلات المنتهية" : "Expired Trips",
  };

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

      {/* Filters and Search */}
      <section className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm sm:p-6">

        {/* Trips Tabs */}
        <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-[var(--wasla-border)] pb-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.value;

            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                aria-pressed={isActive}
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
                  {formatNumber(tab.count)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search and Filters */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">

          {/* Search */}
          <div className="relative">
            <Search
              size={19}
              className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[var(--wasla-muted)] ${
                isArabic ? "right-4" : "left-4"
              }`}
            />

            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                isArabic
                  ? "ابحث باسم المكان أو المرشد السياحي..."
                  : "Search by place name or tour guide..."
              }
              className={`w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface-alt)] py-3 text-sm text-[var(--wasla-text)] outline-none transition placeholder:text-[var(--wasla-muted)] focus:border-[var(--wasla-accent)] focus:ring-2 focus:ring-[var(--wasla-accent)]/10 ${
                isArabic ? "pr-11 pl-4" : "pl-11 pr-4"
              }`}
            />
          </div>

          {/* Type Dropdown */}
          <div className="relative w-full">
            <button
              type="button"
              aria-expanded={isTypeDropdownOpen}
              onClick={() => {
                setIsTypeDropdownOpen(!isTypeDropdownOpen);
                setIsSortDropdownOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface-alt)] px-4 py-3 text-sm font-medium text-[var(--wasla-text)] outline-none transition hover:border-[var(--wasla-accent)] focus:border-[var(--wasla-accent)]"
            >
              <span>{selectedTypeLabel}</span>

              <ChevronDown
                size={18}
                className={`text-[var(--wasla-muted)] transition-transform duration-200 ${
                  isTypeDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isTypeDropdownOpen && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-1 shadow-lg">
                {typeOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setTypeFilter(option.value);
                      setIsTypeDropdownOpen(false);
                    }}
                    className={`w-full rounded-lg px-4 py-3 text-start text-sm font-medium transition ${
                      typeFilter === option.value
                        ? selectedOptionStyle
                        : "text-[var(--wasla-text)] hover:bg-[var(--wasla-surface-alt)]"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <CalendarDays
              size={18}
              className={`pointer-events-none absolute top-1/2 z-10 -translate-y-1/2 text-[var(--wasla-muted)] ${
                isArabic ? "right-4" : "left-4"
              }`}
            />

            <button
              type="button"
              aria-expanded={isSortDropdownOpen}
              onClick={() => {
                setIsSortDropdownOpen(!isSortDropdownOpen);
                setIsTypeDropdownOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface-alt)] py-3 text-sm font-medium text-[var(--wasla-text)] outline-none transition hover:border-[var(--wasla-accent)] ${
                isArabic ? "pr-11 pl-4" : "pl-11 pr-4"
              }`}
            >
              <span>{selectedSortLabel}</span>

              <ChevronDown
                size={18}
                className={`shrink-0 text-[var(--wasla-muted)] transition-transform duration-200 ${
                  isSortDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isSortDropdownOpen && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-1 shadow-lg">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setSortOrder(option.value);
                      setIsSortDropdownOpen(false);
                    }}
                    className={`w-full rounded-lg px-4 py-3 text-start text-sm font-medium transition ${
                      sortOrder === option.value
                        ? selectedOptionStyle
                        : "text-[var(--wasla-text)] hover:bg-[var(--wasla-surface-alt)]"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trips List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[var(--wasla-text)]">
            {activeTabTitle[activeTab]}
          </h2>

          <span className="rounded-full bg-[var(--wasla-primary-soft)] px-3 py-1 text-sm font-semibold text-[var(--wasla-primary)]">
            {formatNumber(filteredTrips.length)}{" "}
            {isArabic ? "رحلات" : "Trips"}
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
              {activeTab === "expired" ? (
                <CalendarX size={30} />
              ) : (
                <CalendarDays size={30} />
              )}
            </div>

            <h3 className="text-lg font-bold text-[var(--wasla-text)]">
              {activeTab === "expired"
                ? isArabic
                  ? "لا توجد رحلات منتهية"
                  : "No Expired Trips"
                : isArabic
                  ? "لا توجد رحلات"
                  : "No Trips Found"}
            </h3>

            <p className="mt-2 text-sm text-[var(--wasla-muted)]">
              {isArabic
                ? "لا توجد رحلات تطابق البحث أو الفلاتر الحالية."
                : "No trips match your current search or filters."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default TouristTripsPage;
