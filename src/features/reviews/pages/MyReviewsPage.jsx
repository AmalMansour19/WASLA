import { useMemo, useState, useRef, useEffect } from "react";

import {
  MessageSquareText,
  Plus,
  Star,
  PenLine,
  Sparkles,
  Search,
  ArrowUpDown,
  CalendarDays,
  ChevronDown,
  X,
  SlidersHorizontal,
  Check,
} from "lucide-react";

import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";
import ReviewCard from "../components/ReviewCard.jsx";
import ReviewForm from "../components/ReviewForm.jsx";

// Temporary mock data
const mockReviews = [
  {
    id: 1,
    targetName: "Khan El Khalili",
    targetNameAr: "خان الخليلي",
    targetType: "Place",
    targetTypeAr: "مكان",
    rating: 5,
    comment:
      "A wonderful experience! The atmosphere, shops, and traditional details were amazing.",
    commentAr:
      "تجربة رائعة! الأجواء والمحلات والتفاصيل التراثية كانت جميلة جدًا.",
    date: "2026-11-20",
  },
  {
    id: 2,
    targetName: "Citadel of Salah El-Din",
    targetNameAr: "قلعة صلاح الدين",
    targetType: "Place",
    targetTypeAr: "مكان",
    rating: 4,
    comment:
      "Beautiful historical place with an incredible view of Cairo.",
    commentAr:
      "مكان تاريخي جميل وإطلالته على القاهرة مميزة جدًا.",
    date: "2026-11-15",
  },
  {
    id: 3,
    targetName: "Ahmed Hassan",
    targetNameAr: "أحمد حسن",
    targetType: "Tour Guide",
    targetTypeAr: "مرشد سياحي",
    rating: 5,
    comment:
      "Very knowledgeable and friendly guide. I really enjoyed the tour.",
    commentAr:
      "مرشد ممتاز ومتعاون، عنده معلومات قيمة واستمتعت جدًا بالجولة.",
    date: "2026-11-10",
  },
];


const NAVY = "#102B43";
const ORANGE = "#FF8A32";

function FilterDropdown({
  value,
  onChange,
  options,
  icon: Icon,
  isDark,
  placeholder,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  const selectedOption = options.find(
    (option) => option.value === value
  );

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={`relative min-w-0 ${
        isOpen ? "z-[100]" : "z-0"
      }`}
    >
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        className={`
          flex min-h-[50px] w-full items-center gap-3 rounded-xl
          border px-4 text-sm font-semibold outline-none
          transition-all duration-300
          ${
            isDark
              ? "border-white/10 bg-[#153046] text-slate-100 hover:border-[#FF8A32]/50"
              : "border-[var(--wasla-border)] bg-[var(--wasla-surface)] text-[var(--wasla-text)] hover:border-[#102B43]/40"
          }
          ${
            isOpen
              ? "border-[#102B43] ring-2 ring-[#102B43]/10"
              : ""
          }
        `}
      >
        <Icon
          size={18}
          className="shrink-0 text-[#FF9A4D]"
        />

        <span className="min-w-0 flex-1 text-start">
          {selectedOption?.label || placeholder}
        </span>

        <ChevronDown
          size={17}
          className={`shrink-0 text-[#FF9A4D] transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`
          absolute start-0 top-[calc(100%+8px)] z-[100] w-full
          overflow-hidden rounded-xl border p-1.5
          shadow-[0_15px_35px_rgba(0,0,0,0.18)]
          transition-all duration-300 ease-out
          ${
            isOpen
              ? "visible translate-y-0 opacity-100"
              : "invisible pointer-events-none -translate-y-2 opacity-0"
          }
          ${
            isDark
              ? "border-white/10 bg-[#153046]"
              : "border-[var(--wasla-border)] bg-white"
          }
        `}
      >
        {options.map((option) => {
          const isSelected = value === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              className={`
                flex w-full items-center justify-between gap-3
                rounded-lg px-3 py-2.5 text-start text-sm
                transition-all duration-200
                ${
                  isSelected
                    ? "bg-[#102B43] font-bold text-white"
                    : isDark
                      ? "text-slate-300 hover:bg-white/[0.07] hover:text-white"
                      : "text-slate-600 hover:bg-[#102B43]/[0.06] hover:text-[#102B43]"
                }
              `}
            >
              <span className="flex min-w-0 items-center gap-2">
                {option.stars !== undefined && (
                  <span className="flex items-center gap-0.5 text-amber-400">
                    {Array.from(
                      { length: option.stars },
                      (_, index) => (
                        <Star
                          key={index}
                          size={12}
                          fill="currentColor"
                        />
                      )
                    )}
                  </span>
                )}

                {option.label}
              </span>

              {isSelected && (
                <Check
                  size={15}
                  className="shrink-0 text-[#FFB16F]"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DateRangeFilter({
  dateFrom,
  dateTo,
  setDateFrom,
  setDateTo,
  isDark,
  isArabic,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  const hasDate = Boolean(dateFrom || dateTo);

  const labels = {
    date: isArabic ? "التاريخ" : "Date Range",
    from: isArabic ? "من تاريخ" : "From",
    to: isArabic ? "إلى تاريخ" : "To",
    apply: isArabic ? "تم" : "Done",
    clear: isArabic ? "مسح التاريخ" : "Clear dates",
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const inputStyle = {
    colorScheme: isDark ? "dark" : "light",
    background: isDark ? "#102B43" : "#F8FAFC",
    color: isDark ? "#F1F5F9" : "#263746",
    borderColor: isDark
      ? "rgba(255,255,255,0.12)"
      : "rgba(16,43,67,0.13)",
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative min-w-0 ${
        isOpen ? "z-[100]" : "z-0"
      }`}
    >
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        className={`
          flex min-h-[50px] w-full items-center gap-3 rounded-xl
          border px-4 text-sm font-semibold outline-none
          transition-all duration-300
          ${
            isDark
              ? "border-white/10 bg-[#153046] text-slate-100 hover:border-[#FF8A32]/50"
              : "border-[var(--wasla-border)] bg-[var(--wasla-surface)] text-[var(--wasla-text)] hover:border-[#102B43]/40"
          }
          ${
            isOpen || hasDate
              ? "border-[#102B43] ring-2 ring-[#102B43]/10"
              : ""
          }
        `}
      >
        <CalendarDays
          size={18}
          className="shrink-0 text-[#FF9A4D]"
        />

        <span className="min-w-0 flex-1 text-start">
          {hasDate
            ? `${dateFrom || "..."} – ${dateTo || "..."}`
            : labels.date}
        </span>

        {hasDate && (
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF8A32]" />
        )}

        <ChevronDown
          size={17}
          className={`shrink-0 text-[#FF9A4D] transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`
          absolute end-0 top-[calc(100%+8px)] z-[100] w-full min-w-[280px]
          rounded-xl border p-4
          shadow-[0_15px_35px_rgba(0,0,0,0.18)]
          transition-all duration-300 ease-out sm:w-[320px]
          ${
            isOpen
              ? "visible translate-y-0 opacity-100"
              : "invisible pointer-events-none -translate-y-2 opacity-0"
          }
          ${
            isDark
              ? "border-white/10 bg-[#153046]"
              : "border-[var(--wasla-border)] bg-white"
          }
        `}
      >
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-extrabold">
            {labels.date}
          </p>

          <button
            type="button"
            onClick={() => {
              setDateFrom("");
              setDateTo("");
            }}
            className="text-xs font-bold text-[#D96B24] transition-colors hover:text-[#FF8A32]"
          >
            {labels.clear}
          </button>
        </div>

        <div className="space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold opacity-70">
              {labels.from}
            </span>

            <input
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(event) => setDateFrom(event.target.value)}
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors focus:border-[#102B43] focus:ring-2 focus:ring-[#102B43]/10"
              style={inputStyle}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold opacity-70">
              {labels.to}
            </span>

            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(event) => setDateTo(event.target.value)}
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors focus:border-[#102B43] focus:ring-2 focus:ring-[#102B43]/10"
              style={inputStyle}
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="mt-4 w-full rounded-lg bg-[#102B43] px-4 py-2.5 text-sm font-bold text-white transition-all duration-300 hover:bg-[#193D59] active:scale-[0.98]"
        >
          {labels.apply}
        </button>
      </div>
    </div>
  );
}


export default function MyReviewsPage() {
  const { language, theme } = usePreferences();

  const isArabic = language === "ar";
  const isDark = theme === "dark";

  const [reviews, setReviews] = useState(mockReviews);
  const [activeType, setActiveType] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showForm, setShowForm] = useState(false);

  const t = {
    eyebrow: isArabic ? "تجاربك وآراؤك" : "YOUR EXPERIENCES",
    title: isArabic ? "تقييماتي" : "My Reviews",
    subtitle: isArabic
      ? "كل تجربة عشتها ورأيك اللي بيساعد غيرك يكتشف أماكن وتجارب مميزة."
      : "Your experiences and opinions help others discover amazing places.",
    totalReviews: isArabic ? "إجمالي التقييمات" : "Total Reviews",
    averageRating: isArabic ? "متوسط التقييم" : "Average Rating",
    all: isArabic ? "كل التقييمات" : "All Reviews",
    places: isArabic ? "تقييمات الأماكن" : "Place Reviews",
    guides: isArabic ? "تقييمات المرشدين" : "Guide Reviews",
    allRatings: isArabic ? "كل التقييمات" : "All Ratings",
    ratingLabel: isArabic ? "التقييم" : "Rating",
    addReview: isArabic ? "أضف تقييم" : "Add Review",
    searchPlaceholder: isArabic
      ? "ابحثي باسم المكان أو المرشد..."
      : "Search places or guides...",
    newest: isArabic ? "الأحدث أولاً" : "Newest First",
    oldest: isArabic ? "الأقدم أولاً" : "Oldest First",
    highest: isArabic ? "أعلى تقييم" : "Highest Rated",
    lowest: isArabic ? "أقل تقييم" : "Lowest Rated",
    emptyTitle: isArabic ? "لسه مفيش تقييمات" : "No Reviews Yet",
    emptyDescription: isArabic
      ? "شاركي تجربتك الأولى وساعدي المسافرين الآخرين."
      : "Share your first experience and help other travelers.",
    noResults: isArabic
      ? "مفيش تقييمات مطابقة للفلاتر"
      : "No reviews match your filters",
    noResultsDescription: isArabic
      ? "جربي تغيير البحث أو الفلاتر."
      : "Try changing your search or filters.",
    writeFirst: isArabic ? "اكتبي أول تقييم" : "Write Your First Review",
    placeReview: isArabic ? "تقييم مكان" : "Place Review",
    guideReview: isArabic ? "تقييم مرشد سياحي" : "Guide Review",
    clearFilters: isArabic ? "مسح الفلاتر" : "Clear Filters",
    filters: isArabic ? "تصفية التقييمات" : "Filter Reviews",
  };

  const averageRating = reviews.length
    ? (
        reviews.reduce((sum, review) => sum + review.rating, 0) /
        reviews.length
      ).toFixed(1)
    : "0.0";

  const ratingOptions = [
    { value: "all", label: t.allRatings },
    ...[5, 4, 3, 2, 1].map((rating) => ({
      value: String(rating),
      label: isArabic ? `${rating} نجوم` : `${rating} Stars`,
      stars: rating,
    })),
  ];

  const sortOptions = [
    { value: "newest", label: t.newest },
    { value: "oldest", label: t.oldest },
    { value: "highest", label: t.highest },
    { value: "lowest", label: t.lowest },
  ];

  const filteredReviews = useMemo(() => {
    let result = [...reviews];

    if (activeType !== "all") {
      result = result.filter((review) => {
        const type = review.targetType?.toLowerCase();

        return activeType === "places"
          ? type === "place"
          : type === "tour guide" || type === "guide";
      });
    }

    if (ratingFilter !== "all") {
      result = result.filter(
        (review) => review.rating === Number(ratingFilter)
      );
    }

    const query = searchQuery.trim().toLowerCase();

    if (query) {
      result = result.filter((review) => {
        const nameEn = review.targetName?.toLowerCase() || "";
        const nameAr = review.targetNameAr?.toLowerCase() || "";

        return nameEn.includes(query) || nameAr.includes(query);
      });
    }

    if (dateFrom) {
      result = result.filter((review) => review.date >= dateFrom);
    }

    if (dateTo) {
      result = result.filter((review) => review.date <= dateTo);
    }

    result.sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.date) - new Date(a.date);
      }

      if (sortBy === "oldest") {
        return new Date(a.date) - new Date(b.date);
      }

      if (sortBy === "highest") {
        return b.rating - a.rating;
      }

      if (sortBy === "lowest") {
        return a.rating - b.rating;
      }

      return 0;
    });

    return result;
  }, [
    reviews,
    activeType,
    ratingFilter,
    searchQuery,
    dateFrom,
    dateTo,
    sortBy,
  ]);

  const hasActiveFilters =
    activeType !== "all" ||
    ratingFilter !== "all" ||
    sortBy !== "newest" ||
    searchQuery.trim() !== "" ||
    dateFrom !== "" ||
    dateTo !== "";

  const handleClearFilters = () => {
    setActiveType("all");
    setRatingFilter("all");
    setSortBy("newest");
    setSearchQuery("");
    setDateFrom("");
    setDateTo("");
  };

  const handleAddReview = (newReview) => {
    setReviews((previous) => [
      {
        ...newReview,
        id: Date.now(),
        date: new Date().toISOString().split("T")[0],
      },
      ...previous,
    ]);

    setShowForm(false);
    handleClearFilters();
  };

  const pageBackground = isDark
    ? "linear-gradient(135deg, #071727 0%, #0B2032 50%, #081A2B 100%)"
    : "var(--wasla-background)";

  const panelStyle = {
    background: isDark
      ? "linear-gradient(145deg, rgba(21,48,70,0.88), rgba(10,29,46,0.91))"
      : "color-mix(in srgb, var(--wasla-surface) 75%, transparent)",
    borderColor: isDark
      ? "rgba(148,180,204,0.18)"
      : "var(--wasla-border)",
    boxShadow: isDark
      ? "0 18px 45px rgba(0,0,0,0.20)"
      : "0 10px 30px rgba(0,0,0,0.06)",
  };

  const typeFilters = [
    { value: "all", label: t.all, count: reviews.length },
    {
      value: "places",
      label: t.places,
      count: reviews.filter(
        (review) => review.targetType?.toLowerCase() === "place"
      ).length,
    },
    {
      value: "guides",
      label: t.guides,
      count: reviews.filter((review) => {
        const type = review.targetType?.toLowerCase();
        return type === "tour guide" || type === "guide";
      }).length,
    },
  ];

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="relative isolate -m-4 min-h-full overflow-visible p-4 sm:-m-6 sm:p-6 lg:-m-8 lg:p-8"
      style={{
        background: pageBackground,
        color: isDark ? "#F1F5F9" : "var(--wasla-text)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-24 top-20 -z-10 h-72 w-72 rounded-full bg-[#FF8A32]/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 bottom-20 -z-10 h-80 w-80 rounded-full bg-[#FF8A32]/5 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-[1600px]">
        {/* Header */}
        <section className="mb-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-3">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border"
                style={{
                  backgroundColor: "rgba(255,138,50,0.13)",
                  borderColor: "rgba(255,138,50,0.3)",
                  color: "#FF9A4D",
                }}
              >
                <MessageSquareText size={21} />
              </span>

              <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#FF9A4D]">
                {t.eyebrow}
              </span>
            </div>

            <h1
              className="mb-2 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl"
              style={{
                color: isDark ? "#F8FAFC" : "var(--wasla-primary)",
              }}
            >
              {t.title}
            </h1>

            <p
              className="max-w-2xl text-sm leading-7 sm:text-base"
              style={{
                color: isDark ? "#B4C5D4" : "var(--wasla-text-secondary)",
              }}
            >
              {t.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-[#102B43] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#102B43]/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#193D59] active:scale-[0.98]"
          >
            <Plus size={19} />
            {t.addReview}
          </button>
        </section>

        {/* Statistics */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div
            className="flex items-center gap-4 rounded-2xl border p-5 backdrop-blur-xl"
            style={panelStyle}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF8A32]/15 text-[#FF9A4D]">
              <MessageSquareText size={23} />
            </span>

            <div>
              <p
                className="text-2xl font-extrabold"
                style={{
                  color: isDark ? "#FFFFFF" : NAVY,
                }}
              >
                {reviews.length}
              </p>

              <p
                className="text-xs font-semibold"
                style={{
                  color: isDark ? "#AFC2D2" : "var(--wasla-text-secondary)",
                }}
              >
                {t.totalReviews}
              </p>
            </div>
          </div>

          <div
            className="flex items-center gap-4 rounded-2xl border p-5 backdrop-blur-xl"
            style={panelStyle}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF8A32]/15 text-[#FF9A4D]">
              <Star size={23} fill="currentColor" />
            </span>

            <div>
              <p
                className="text-2xl font-extrabold"
                style={{
                  color: isDark ? "#FFFFFF" : NAVY,
                }}
              >
                {averageRating}
                <span className="ms-1 text-sm text-[#FF9A4D]">/ 5</span>
              </p>

              <p
                className="text-xs font-semibold"
                style={{
                  color: isDark ? "#AFC2D2" : "var(--wasla-text-secondary)",
                }}
              >
                {t.averageRating}
              </p>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section
          className="relative z-30 mb-7 overflow-visible rounded-2xl border p-4 backdrop-blur-xl sm:p-5"
          style={panelStyle}
        >
            
{/* Animated decorative background */}
<div
  aria-hidden="true"
  className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
>
  {/* Large curved circles */}
  <div className="absolute -bottom-28 -left-16 h-64 w-64 rounded-full border border-slate-400/15" />

  <div className="absolute -bottom-36 -left-24 h-80 w-80 rounded-full border border-slate-400/15" />

  <div className="absolute -bottom-44 -left-32 h-96 w-96 rounded-full border border-slate-400/10" />

  {/* Animated location icon */}
{/* Right decorative curved circles */}
<div className="absolute -right-20 -top-32 h-64 w-64 rounded-full border border-slate-400/10 animate-[pulse_7s_ease-in-out_infinite]" />

<div className="absolute -right-28 -top-40 h-80 w-80 rounded-full border border-slate-400/10" />

<div className="absolute -right-36 -top-48 h-96 w-96 rounded-full border border-slate-400/[0.07]" />

{/* Subtle orange glow */}
<div className="absolute -right-10 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full bg-[#FF8A32]/[0.04] blur-3xl" />

  {/* Small glowing circles */}
  <div className="absolute right-[18%] top-[20%] h-2 w-2 rounded-full bg-[#FF8A32]/30 animate-ping" />

  {/* Soft background glow */}
  <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#FF8A32]/[0.05] blur-3xl" />
</div>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={19} className="text-[#FF9A4D]" />
              <h2 className="text-sm font-extrabold">{t.filters}</h2>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-[#D96B24] transition-colors duration-200 hover:bg-[#FF8A32]/10"
              >
                <X size={14} />
                {t.clearFilters}
              </button>
            )}
          </div>

          {/* Type filters */}
          <div className="mb-5 flex flex-wrap gap-2">
            {typeFilters.map((filter) => {
              const isActive = activeType === filter.value;

              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setActiveType(filter.value)}
                  aria-pressed={isActive}
                  className={`
                    inline-flex min-h-[42px] items-center gap-2
                    rounded-xl border px-4 py-2.5 text-sm font-bold
                    transition-all duration-300 ease-out
                    active:scale-[0.97]
                    ${
                      isActive
                        ? "border-[#102B43] bg-[#102B43] text-white shadow-md shadow-[#102B43]/20"
                        : isDark
                          ? "border-white/10 bg-white/[0.03] text-slate-300 hover:border-[#FF8A32]/50 hover:bg-white/[0.07] hover:text-white"
                          : "border-[var(--wasla-border)] bg-[var(--wasla-surface)] text-[var(--wasla-text-secondary)] hover:border-[#102B43]/40 hover:bg-[#102B43]/5 hover:text-[#102B43]"
                    }
                  `}
                >
                  <span>{filter.label}</span>

                  <span
                    className={`inline-flex h-6 min-w-6 items-center justify-center rounded-lg px-1.5 text-[11px] font-extrabold ${
                      isActive
                        ? "bg-white/15 text-white"
                        : isDark
                          ? "bg-white/10 text-slate-300"
                          : "bg-[#102B43]/[0.06] text-[#102B43]"
                    }`}
                  >
                    {filter.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search and dropdown filters */}
          <div className="relative z-10 grid grid-cols-1 gap-3 overflow-visible sm:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search
                size={18}
                className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${
                  isArabic ? "right-4" : "left-4"
                }`}
                style={{
                  color: isDark ? "#91A8BA" : "var(--wasla-text-secondary)",
                }}
              />

              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={t.searchPlaceholder}
                className="min-h-[50px] w-full rounded-xl border py-3 text-sm outline-none transition-all duration-300 focus:border-[#102B43] focus:ring-2 focus:ring-[#102B43]/10"
                style={{
                  paddingInlineStart: "2.8rem",
                  paddingInlineEnd: "1rem",
                  background: isDark ? "#153046" : "var(--wasla-surface)",
                  color: isDark ? "#F1F5F9" : "var(--wasla-text)",
                  borderColor: isDark
                    ? "rgba(255,255,255,0.1)"
                    : "var(--wasla-border)",
                }}
              />
            </div>

            <FilterDropdown
              value={ratingFilter}
              onChange={setRatingFilter}
              options={ratingOptions}
              icon={Star}
              isDark={isDark}
              placeholder={t.ratingLabel}
            />

            <FilterDropdown
              value={sortBy}
              onChange={setSortBy}
              options={sortOptions}
              icon={ArrowUpDown}
              isDark={isDark}
              placeholder={t.newest}
            />

            <DateRangeFilter
              dateFrom={dateFrom}
              dateTo={dateTo}
              setDateFrom={setDateFrom}
              setDateTo={setDateTo}
              isDark={isDark}
              isArabic={isArabic}
            />
          </div>
        </section>

        {/* Reviews */}
        {filteredReviews.length > 0 ? (
          <section className="relative z-0 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {filteredReviews.map((review) => {
              const isPlace =
                review.targetType?.toLowerCase() === "place";

              return (
                <div key={review.id} className="flex flex-col gap-3">
                  <span
                    className="w-fit rounded-full border px-3 py-1 text-xs font-bold"
                    style={{
                      background: isDark
                        ? "rgba(255,138,50,0.12)"
                        : "rgba(244,124,54,0.09)",
                      color: "#F47C36",
                      borderColor: "rgba(244,124,54,0.25)",
                    }}
                  >
                    {isPlace ? t.placeReview : t.guideReview}
                  </span>

                  <ReviewCard
                    review={review}
                    isArabic={isArabic}
                    isDark={isDark}
                  />
                </div>
              );
            })}
          </section>
        ) : (
          <section
            className="relative z-0 flex min-h-[320px] flex-col items-center justify-center rounded-3xl border px-6 py-12 text-center backdrop-blur-xl"
            style={panelStyle}
          >
            <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#FF8A32]/15 text-[#FF9A4D]">
              <Sparkles size={35} />
            </span>

            <h2 className="mb-3 text-xl font-extrabold">
              {reviews.length === 0 ? t.emptyTitle : t.noResults}
            </h2>

            <p
              className="mb-7 max-w-md text-sm leading-7"
              style={{
                color: isDark ? "#B4C5D4" : "var(--wasla-text-secondary)",
              }}
            >
              {reviews.length === 0
                ? t.emptyDescription
                : t.noResultsDescription}
            </p>

            {reviews.length === 0 ? (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 rounded-xl bg-[#102B43] px-5 py-3 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#193D59]"
              >
                <PenLine size={17} />
                {t.writeFirst}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-xl bg-[#102B43] px-5 py-3 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#193D59]"
              >
                {t.clearFilters}
              </button>
            )}
          </section>
        )}
      </div>

      {/* Review Form Modal */}
      {showForm && (
        <ReviewForm
          isArabic={isArabic}
          isDark={isDark}
          onClose={() => setShowForm(false)}
          onSubmit={handleAddReview}
        />
      )}
    </main>
  );
}
