import { useEffect, useState } from "react";

import {
  CalendarCheck,
  ClipboardList,
  CheckCircle2,
  Clock3,
  XCircle,
  Search,
  CalendarDays,
  ChevronDown,
  CalendarX,
} from "lucide-react";

import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";
import { useAuth } from "../../../app/contexts/AuthContext.jsx";

import {
  getUserBookings,
  cancelBooking as cancelBookingService,
} from "../services/bookingService.js";

import BookingCard from "../components/BookingCard";

function TouristBookingsPage() {
  const { language, theme } = usePreferences();
  const { user } = useAuth();

  const isArabic = language === "ar";
  const isDark = theme === "dark";

  const formatNumber = (value) => {
    return new Intl.NumberFormat(
      isArabic ? "ar-EG" : "en-US"
    ).format(Number(value) || 0);
  };

  const [bookings, setBookings] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("latest");
  const [typeFilter, setTypeFilter] = useState("all");

  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);

  // Load current user's bookings
  useEffect(() => {
    if (!user?.id) {
      setBookings([]);
      return;
    }

    setBookings(getUserBookings(user.id));
  }, [user?.id]);

  // Normalize status
  const getStatus = (booking) =>
    String(booking.status || "").toLowerCase();

  // Statistics
  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter(
    (booking) => getStatus(booking) === "confirmed"
  ).length;

  const pendingBookings = bookings.filter(
    (booking) => getStatus(booking) === "pending"
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => getStatus(booking) === "cancelled"
  ).length;

  const expiredBookings = bookings.filter(
    (booking) => getStatus(booking) === "expired"
  ).length;

  const confirmedRate =
    totalBookings === 0
      ? 0
      : Math.round((confirmedBookings / totalBookings) * 100);

  // Filters, search and sorting
  const filteredBookings = bookings
    .filter((booking) => {
      const status = getStatus(booking);

      const matchesFilter =
        activeFilter === "all" || status === activeFilter;

      const searchableText = String(
        booking.itemName || ""
      ).toLowerCase();

      const matchesSearch = searchableText.includes(
        searchTerm.trim().toLowerCase()
      );

      const matchesType =
        typeFilter === "all" || booking.itemType === typeFilter;

      return matchesFilter && matchesSearch && matchesType;
    })
    .sort((a, b) => {
      const dateA = new Date(a.bookingDate).getTime();
      const dateB = new Date(b.bookingDate).getTime();

      const safeDateA = Number.isNaN(dateA) ? 0 : dateA;
      const safeDateB = Number.isNaN(dateB) ? 0 : dateB;

      return sortOrder === "latest"
        ? safeDateB - safeDateA
        : safeDateA - safeDateB;
    });

  // Cancel booking
  const handleCancelBooking = (bookingId) => {
    if (!user?.id) return;

    cancelBookingService(bookingId, user.id);

    setBookings(getUserBookings(user.id));
  };

  // Selected option style
  const selectedOptionStyle = isDark
    ? "bg-orange-500/20 text-orange-400"
    : "bg-orange-100 text-orange-700";

  // Statistics cards
  const statistics = [
    {
      label: isArabic ? "إجمالي الحجوزات" : "TOTAL BOOKINGS",
      value: totalBookings,
      description: isArabic ? "جميع حجوزاتك" : "All your bookings",
      filter: "all",
      icon: ClipboardList,
      color: "var(--wasla-primary)",
      softColor: "var(--wasla-primary-soft)",
    },
    {
      label: isArabic ? "حجوزات مؤكدة" : "CONFIRMED",
      value: confirmedBookings,
      description: isArabic
        ? "الحجوزات التي تم تأكيدها"
        : "Confirmed bookings",
      filter: "confirmed",
      icon: CheckCircle2,
      color: "var(--wasla-success)",
      softColor: "var(--wasla-success-soft)",
    },
    {
      label: isArabic ? "قيد الانتظار" : "PENDING",
      value: pendingBookings,
      description: isArabic
        ? "في انتظار التأكيد"
        : "Awaiting confirmation",
      filter: "pending",
      icon: Clock3,
      color: "var(--wasla-warning)",
      softColor: "var(--wasla-warning-soft)",
    },
    {
      label: isArabic ? "حجوزات ملغاة" : "CANCELLED",
      value: cancelledBookings,
      description: isArabic
        ? "الحجوزات التي تم إلغاؤها"
        : "Cancelled bookings",
      filter: "cancelled",
      icon: XCircle,
      color: "var(--wasla-danger)",
      softColor: "var(--wasla-danger-soft)",
    },
    {
      label: isArabic ? "حجوزات منتهية" : "EXPIRED",
      value: expiredBookings,
      description: isArabic
        ? "انتهت مهلة تأكيدها"
        : "Confirmation deadline passed",
      filter: "expired",
      icon: CalendarX,
      color: "#9333EA",
      softColor: "rgba(147, 51, 234, 0.12)",
    },
  ];

  // Filter tabs
  const tabs = [
    {
      value: "all",
      label: isArabic ? "الكل" : "All",
      icon: ClipboardList,
      activeBg: "#475569",
      countBg: "#334155",
      count: totalBookings,
    },
    {
      value: "confirmed",
      label: isArabic ? "مؤكدة" : "Confirmed",
      icon: CheckCircle2,
      activeBg: "#059669",
      countBg: "#047857",
      count: confirmedBookings,
    },
    {
      value: "pending",
      label: isArabic ? "قيد الانتظار" : "Pending",
      icon: Clock3,
      activeBg: "#d97706",
      countBg: "#92400e",
      count: pendingBookings,
    },
    {
      value: "cancelled",
      label: isArabic ? "ملغاة" : "Cancelled",
      icon: XCircle,
      activeBg: "#e11d48",
      countBg: "#9f1239",
      count: cancelledBookings,
    },
    {
      value: "expired",
      label: isArabic ? "منتهية" : "Expired",
      icon: CalendarX,
      activeBg: "#9333EA",
      countBg: "#6b21a8",
      count: expiredBookings,
    },
  ];

  // Dropdown options
  const typeOptions = [
    {
      value: "all",
      label: isArabic ? "كل الحجوزات" : "All Bookings",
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

  const selectedTypeLabel = typeOptions.find(
    (option) => option.value === typeFilter
  )?.label;

  const selectedSortLabel = sortOptions.find(
    (option) => option.value === sortOrder
  )?.label;

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className="mx-auto w-full max-w-7xl space-y-6"
    >
      {/* Page Header */}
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
              <CalendarCheck size={17} />

              <span>
                {isArabic
                  ? "إدارة ومتابعة الحجوزات"
                  : "Booking Management & Tracking"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <CalendarCheck
                size={32}
                className="shrink-0 text-[#FFB17F]"
              />

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {isArabic ? "حجوزاتي" : "My Bookings"}
              </h1>
            </div>

            <p className="mt-4 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              {isArabic
                ? "تابع جميع حجوزاتك السياحية، وراجع حالتها، وأدر رحلاتك بسهولة من مكان واحد."
                : "Manage and track all your travel bookings, review their status, and keep your trips organized in one place."}
            </p>
          </div>

          {/* Confirmed Rate */}
          <div className="flex min-w-0 items-center gap-4 self-start rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm lg:min-w-[280px] lg:self-auto">
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full p-[5px]"
              style={{
                background: `conic-gradient(var(--wasla-success) ${confirmedRate}%, rgba(255,255,255,0.18) ${confirmedRate}%)`,
              }}
            >
              <div
                className="flex h-full w-full items-center justify-center rounded-full"
                style={{
                  background: isDark
                    ? "var(--wasla-surface)"
                    : "#183B56",
                }}
              >
                <span className="text-xl font-extrabold text-[#62D6A7]">
                  {formatNumber(confirmedRate)}%
                </span>
              </div>
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-white/70">
                {isArabic ? "نسبة التأكيد" : "CONFIRMED RATE"}
              </p>

              <h2 className="mt-1 text-lg font-bold">
                {isArabic ? "الحجوزات المؤكدة" : "Confirmed Bookings"}
              </h2>

              <p className="mt-1 text-xs text-white/70">
                {formatNumber(confirmedBookings)}{" "}
                {isArabic ? "من أصل" : "of"}{" "}
                {formatNumber(totalBookings)}{" "}
                {isArabic ? "حجوزات" : "bookings"}
              </p>
            </div>
          </div>
        </div>

        {/* Decorative circles */}
        <div className="pointer-events-none absolute -bottom-24 -end-10 h-56 w-56 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-16 -end-2 h-40 w-40 rounded-full border border-white/10" />
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statistics.map((item) => {
          const Icon = item.icon;
          const isActive = activeFilter === item.filter;

          return (
            <button
              key={item.filter}
              type="button"
              onClick={() => setActiveFilter(item.filter)}
              aria-pressed={isActive}
              className={`rounded-2xl border bg-[var(--wasla-surface)] p-5 text-start shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md ${
                isActive ? "ring-2" : "border-transparent"
              }`}
              style={{
                borderColor: isActive ? item.color : undefined,
                "--tw-ring-color": isActive
                  ? `color-mix(in srgb, ${item.color} 25%, transparent)`
                  : undefined,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = item.color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = isActive
                  ? item.color
                  : "transparent";
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold tracking-wide text-[var(--wasla-muted)]">
                  {item.label}
                </p>

                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: item.softColor,
                    color: item.color,
                  }}
                >
                  <Icon size={22} />
                </div>
              </div>

              <h2
                className="mt-4 text-3xl font-extrabold"
                style={{ color: item.color }}
              >
                {formatNumber(item.value)}
              </h2>

              <p className="mt-2 text-xs text-[var(--wasla-muted)]">
                {item.description}
              </p>
            </button>
          );
        })}
      </section>

      {/* Filters and Search */}
      <section className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm sm:p-6">
        {/* Tabs */}
        <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-[var(--wasla-border)] pb-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeFilter === tab.value;

            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveFilter(tab.value)}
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

        {/* Search and Sort */}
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

      {/* Bookings List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[var(--wasla-text)]">
            {isArabic ? "قائمة الحجوزات" : "Bookings List"}
          </h2>

          <span className="rounded-full bg-[var(--wasla-primary-soft)] px-3 py-1 text-sm font-semibold text-[var(--wasla-primary)]">
            {formatNumber(filteredBookings.length)}{" "}
            {isArabic ? "حجز" : "Bookings"}
          </span>
        </div>

        {filteredBookings.length > 0 ? (
          filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={handleCancelBooking}
              isArabic={isArabic}
            />
          ))
        ) : (
          <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--wasla-primary-soft)] text-[var(--wasla-primary)]">
              <ClipboardList size={30} />
            </div>

            <h3 className="text-lg font-bold text-[var(--wasla-text)]">
              {isArabic ? "لا توجد حجوزات" : "No Bookings Found"}
            </h3>

            <p className="mt-2 text-sm text-[var(--wasla-muted)]">
              {isArabic
                ? "لا توجد حجوزات تطابق البحث أو الفلتر الحالي."
                : "No bookings match your current search or filter."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default TouristBookingsPage;
