
import { useMemo, useState } from "react";
import {
  MessageSquareText,
  Plus,
  Star,
  PenLine,
  Sparkles,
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

export default function MyReviewsPage() {
  const { language, theme } = usePreferences();

  const isArabic = language === "ar";
  const isDark = theme === "dark";

  const [reviews, setReviews] = useState(mockReviews);
  const [activeFilter, setActiveFilter] = useState("all");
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
    fiveStars: isArabic ? "5 نجوم" : "5 Stars",
    fourStars: isArabic ? "4 نجوم" : "4 Stars",
    threeStars: isArabic ? "3 نجوم" : "3 Stars",
    addReview: isArabic ? "أضف تقييم" : "Add Review",
    emptyTitle: isArabic ? "لسه مفيش تقييمات" : "No Reviews Yet",
    emptyDescription: isArabic
      ? "شاركي تجربتك الأولى وساعدي المسافرين الآخرين."
      : "Share your first experience and help other travelers.",
    writeFirst: isArabic ? "اكتبي أول تقييم" : "Write Your First Review",
  };

  const averageRating = reviews.length
    ? (
        reviews.reduce((sum, review) => sum + review.rating, 0) /
        reviews.length
      ).toFixed(1)
    : "0.0";

  const filteredReviews = useMemo(() => {
    if (activeFilter === "all") return reviews;

    return reviews.filter(
      (review) => review.rating === Number(activeFilter)
    );
  }, [reviews, activeFilter]);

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
    setActiveFilter("all");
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

  const filters = [
    { value: "all", label: t.all },
    { value: "5", label: t.fiveStars },
    { value: "4", label: t.fourStars },
    { value: "3", label: t.threeStars },
  ];

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="relative isolate -m-4 min-h-full overflow-hidden p-4 sm:-m-6 sm:p-6 lg:-m-8 lg:p-8"
      style={{
        background: pageBackground,
        color: isDark ? "#F1F5F9" : "var(--wasla-text)",
      }}
    >
      {/* Background Decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-24 top-20 -z-10 h-72 w-72 rounded-full bg-[#FF8A32]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 bottom-20 -z-10 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl"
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
            className="flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F47C36] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#FF9955] active:scale-[0.98]"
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
                  color: isDark ? "#FFFFFF" : "var(--wasla-primary)",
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
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
              <Star size={23} fill="currentColor" />
            </span>

            <div>
              <p
                className="text-2xl font-extrabold"
                style={{
                  color: isDark ? "#FFFFFF" : "var(--wasla-primary)",
                }}
              >
                {averageRating}
                <span className="ms-1 text-sm text-amber-400">/ 5</span>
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
        <section className="mb-6 flex flex-wrap items-center gap-2">
          {filters.map((filter) => {
            const isActive = activeFilter === filter.value;

            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                className="rounded-xl border px-4 py-2.5 text-sm font-bold transition-all duration-300"
                style={{
                  background: isActive
                    ? "#F47C36"
                    : isDark
                      ? "rgba(21,48,70,0.65)"
                      : "var(--wasla-surface)",
                  color: isActive
                    ? "#FFFFFF"
                    : isDark
                      ? "#C5D3DF"
                      : "var(--wasla-text-secondary)",
                  borderColor: isActive
                    ? "#F47C36"
                    : isDark
                      ? "rgba(148,180,204,0.18)"
                      : "var(--wasla-border)",
                }}
              >
                {filter.label}
              </button>
            );
          })}
        </section>

        {/* Reviews */}
        {filteredReviews.length > 0 ? (
          <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {filteredReviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                isArabic={isArabic}
                isDark={isDark}
              />
            ))}
          </section>
        ) : (
          <section
            className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border px-6 py-12 text-center backdrop-blur-xl"
            style={panelStyle}
          >
            <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#FF8A32]/15 text-[#FF9A4D]">
              <Sparkles size={35} />
            </span>

            <h2 className="mb-3 text-xl font-extrabold">
              {t.emptyTitle}
            </h2>

            <p
              className="mb-7 max-w-md text-sm leading-7"
              style={{
                color: isDark ? "#B4C5D4" : "var(--wasla-text-secondary)",
              }}
            >
              {t.emptyDescription}
            </p>

            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 rounded-xl bg-[#F47C36] px-5 py-3 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#FF9955]"
            >
              <PenLine size={17} />
              {t.writeFirst}
            </button>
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
