
import { memo } from "react";
import {
  Star,
  MapPin,
  UserRound,
  CalendarDays,
  MessageSquareText,
} from "lucide-react";

const ReviewCard = memo(function ReviewCard({
  review,
  isArabic = false,
  isDark = false,
}) {
  const targetName = isArabic
    ? review.targetNameAr || review.targetName
    : review.targetName;

  const targetType = isArabic
    ? review.targetTypeAr || review.targetType
    : review.targetType;

  const comment = isArabic
    ? review.commentAr || review.comment
    : review.comment;

  const isGuide =
    review.targetType === "Tour Guide" ||
    review.targetTypeAr === "مرشد سياحي";

  const formattedDate = review.date
    ? new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(`${review.date}T12:00:00`))
    : "";

  const cardStyle = {
    background: isDark
      ? "linear-gradient(145deg, rgba(21,48,70,0.88), rgba(10,29,46,0.94))"
      : "color-mix(in srgb, var(--wasla-surface) 75%, transparent)",
    borderColor: isDark
      ? "rgba(148,180,204,0.18)"
      : "var(--wasla-border)",
    boxShadow: isDark
      ? "0 12px 35px rgba(0,0,0,0.18)"
      : "0 8px 25px rgba(0,0,0,0.05)",
  };

  return (
    <article
      className="
        group relative flex min-w-0 flex-col overflow-hidden
        rounded-[26px] border p-5 backdrop-blur-xl
        transition-[transform,border-color,box-shadow]
        duration-500
        [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]
        hover:-translate-y-1
        hover:border-[#FF8A32]/50
        hover:shadow-[0_18px_40px_rgba(0,0,0,0.18)]
        motion-reduce:transition-none
        sm:p-6
      "
      style={cardStyle}
      dir={isArabic ? "rtl" : "ltr"}
    >
      {/* Top Accent */}
      <div
        className="
          absolute inset-x-0 top-0 h-1
          origin-left scale-x-75
          bg-gradient-to-r from-[#F47C36] via-[#FFAB65] to-transparent
          opacity-60
          transition-all duration-700
          [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]
          group-hover:scale-x-100 group-hover:opacity-100
          motion-reduce:transition-none
        "
      />

      {/* Card Header */}
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="
              flex h-12 w-12 shrink-0 items-center justify-center
              rounded-2xl border border-[#FF8A32]/20
              bg-[#FF8A32]/10 text-[#FF9A4D]
              transition-all duration-700
              group-hover:border-[#FF8A32]/40
              group-hover:bg-[#FF8A32]/15
              group-hover:-translate-y-0.5
              motion-reduce:transition-none
            "
          >
            {isGuide ? (
              <UserRound size={22} />
            ) : (
              <MapPin size={22} />
            )}
          </span>

          <div className="min-w-0">
            <h3
              className="truncate text-base font-extrabold sm:text-lg"
              style={{
                color: isDark ? "#F8FAFC" : "var(--wasla-primary)",
              }}
              title={targetName}
            >
              {targetName}
            </h3>

            <p
              className="mt-1 text-xs font-semibold"
              style={{
                color: isDark ? "#AFC2D2" : "var(--wasla-text-secondary)",
              }}
            >
              {targetType}
            </p>
          </div>
        </div>

        <span
          className="
            flex shrink-0 items-center gap-1 rounded-xl
            border border-[#FF8A32]/20 bg-[#FF8A32]/10
            px-2.5 py-1.5 text-sm font-extrabold text-[#FF9A4D]
            transition-all duration-500
            group-hover:border-[#FF8A32]/40
            group-hover:bg-[#FF8A32]/15
            motion-reduce:transition-none
          "
        >
          <Star size={14} fill="currentColor" />
          {review.rating}
        </span>
      </div>

      {/* Stars */}
      <div
        className="mb-5 flex items-center gap-1"
        aria-label={`${review.rating} out of 5 stars`}
      >
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            size={17}
            fill={index < review.rating ? "currentColor" : "none"}
            className={
              index < review.rating
                ? "text-[#FFAD42] transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
                : isDark
                  ? "text-slate-600"
                  : "text-slate-300"
            }
          />
        ))}
      </div>

      {/* Comment */}
      <div className="mb-6 flex-1">
        <div className="mb-2 flex items-center gap-2 text-[#FF9A4D]">
          <MessageSquareText size={16} />
          <span className="text-xs font-bold">
            {isArabic ? "تعليقك" : "Your Comment"}
          </span>
        </div>

        <p
          className="text-sm leading-7"
          style={{
            color: isDark ? "#C5D3DF" : "var(--wasla-text-secondary)",
          }}
        >
          {comment}
        </p>
      </div>

      {/* Footer */}
      <div
        className="flex items-center gap-2 border-t pt-4"
        style={{
          borderColor: isDark
            ? "rgba(148,180,204,0.15)"
            : "var(--wasla-border)",
          color: isDark ? "#AFC2D2" : "var(--wasla-text-secondary)",
        }}
      >
        <CalendarDays size={15} className="shrink-0 text-[#FF9A4D]" />
        <span className="text-xs font-semibold">
          {formattedDate}
        </span>
      </div>
    </article>
  );
});

export default ReviewCard;
