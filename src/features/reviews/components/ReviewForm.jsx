
import { useState } from "react";
import {
  X,
  Star,
  MessageSquareText,
  MapPin,
  UserRound,
  Send,
  AlertCircle,
} from "lucide-react";

export default function ReviewForm({
  isArabic = false,
  isDark = false,
  onClose,
  onSubmit,
}) {
  const [targetType, setTargetType] = useState("Place");
  const [targetName, setTargetName] = useState("");
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState({});

  const t = {
    title: isArabic ? "إضافة تقييم جديد" : "Write a Review",
    subtitle: isArabic
      ? "شارك تجربتك وساعد الآخرين في اختيار تجربتهم القادمة."
      : "Share your experience and help others plan their next adventure.",
    targetType: isArabic ? "نوع التقييم" : "Review Type",
    place: isArabic ? "مكان سياحي" : "Place",
    guide: isArabic ? "مرشد سياحي" : "Tour Guide",
    targetName: isArabic ? "اسم المكان أو المرشد" : "Place or Guide Name",
    targetPlaceholder: isArabic
      ? "اكتب الاسم هنا..."
      : "Enter the name here...",
    rating: isArabic ? "تقييمك" : "Your Rating",
    comment: isArabic ? "اكتب تجربتك" : "Your Experience",
    commentPlaceholder: isArabic
      ? "احكيلنا عن تجربتك..."
      : "Tell us about your experience...",
    cancel: isArabic ? "إلغاء" : "Cancel",
    submit: isArabic ? "إرسال التقييم" : "Submit Review",
    requiredName: isArabic
      ? "من فضلك اكتبي اسم المكان أو المرشد."
      : "Please enter the place or guide name.",
    requiredRating: isArabic
      ? "من فضلك اختاري عدد النجوم."
      : "Please select a star rating.",
    requiredComment: isArabic
      ? "من فضلك اكتبي تعليقك."
      : "Please write your comment.",
    commentLength: isArabic
      ? "التعليق لازم يكون 10 أحرف على الأقل."
      : "Your comment must be at least 10 characters.",
  };

  const validateForm = () => {
    const newErrors = {};

    if (!targetName.trim()) {
      newErrors.targetName = t.requiredName;
    }

    if (rating === 0) {
      newErrors.rating = t.requiredRating;
    }

    if (!comment.trim()) {
      newErrors.comment = t.requiredComment;
    } else if (comment.trim().length < 10) {
      newErrors.comment = t.commentLength;
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const trimmedName = targetName.trim();
    const trimmedComment = comment.trim();

    onSubmit?.({
      targetName: trimmedName,
      targetNameAr: trimmedName,
      targetType,
      targetTypeAr:
        targetType === "Place" ? "مكان" : "مرشد سياحي",
      rating,
      comment: trimmedComment,
      commentAr: trimmedComment,
    });
  };

  const inputStyle = {
    background: isDark
      ? "rgba(5,18,31,0.55)"
      : "var(--wasla-background)",
    borderColor: isDark
      ? "rgba(148,180,204,0.2)"
      : "var(--wasla-border)",
    color: isDark ? "#F1F5F9" : "var(--wasla-text)",
  };

  const labelStyle = {
    color: isDark ? "#E2E8F0" : "var(--wasla-primary)",
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      dir={isArabic ? "rtl" : "ltr"}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-form-title"
        className="relative my-auto w-full max-w-xl overflow-hidden rounded-[28px] border shadow-2xl"
        style={{
          background: isDark
            ? "linear-gradient(145deg, #153046, #0A1D2E)"
            : "var(--wasla-surface)",
          borderColor: isDark
            ? "rgba(148,180,204,0.2)"
            : "var(--wasla-border)",
          boxShadow: "0 25px 80px rgba(0,0,0,0.35)",
        }}
      >
        {/* Top Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#F47C36] via-[#FFAB65] to-transparent" />

        <div className="p-5 sm:p-7">
          {/* Header */}
          <div className="mb-7 flex items-start justify-between gap-4">
            <div>
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#FF8A32]/20 bg-[#FF8A32]/10 text-[#FF9A4D]">
                <MessageSquareText size={21} />
              </span>

              <h2
                id="review-form-title"
                className="text-xl font-extrabold sm:text-2xl"
                style={{
                  color: isDark ? "#F8FAFC" : "var(--wasla-primary)",
                }}
              >
                {t.title}
              </h2>

              <p
                className="mt-2 text-sm leading-6"
                style={{
                  color: isDark ? "#AFC2D2" : "var(--wasla-text-secondary)",
                }}
              >
                {t.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={isArabic ? "إغلاق" : "Close"}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-[#FF8A32]/15 hover:text-[#FF9A4D]"
              style={{
                color: isDark ? "#C5D3DF" : "var(--wasla-text-secondary)",
              }}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Target Type */}
            <div>
              <label className="mb-3 block text-sm font-bold" style={labelStyle}>
                {t.targetType}
              </label>

              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    value: "Place",
                    label: t.place,
                    icon: MapPin,
                  },
                  {
                    value: "Tour Guide",
                    label: t.guide,
                    icon: UserRound,
                  },
                ].map((option) => {
                  const Icon = option.icon;
                  const active = targetType === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setTargetType(option.value)}
                      className="flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition-all duration-300"
                      style={{
                        background: active
                          ? "rgba(255,138,50,0.13)"
                          : "transparent",
                        borderColor: active
                          ? "#F47C36"
                          : isDark
                            ? "rgba(148,180,204,0.2)"
                            : "var(--wasla-border)",
                        color: active
                          ? "#FF9A4D"
                          : isDark
                            ? "#C5D3DF"
                            : "var(--wasla-text-secondary)",
                      }}
                    >
                      <Icon size={17} />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Name */}
            <div>
              <label
                htmlFor="review-target-name"
                className="mb-2 block text-sm font-bold"
                style={labelStyle}
              >
                {t.targetName}
              </label>

              <input
                id="review-target-name"
                type="text"
                value={targetName}
                onChange={(event) => {
                  setTargetName(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    targetName: "",
                  }));
                }}
                placeholder={t.targetPlaceholder}
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-[#F47C36] focus:ring-2 focus:ring-[#F47C36]/15"
                style={inputStyle}
              />

              {errors.targetName && (
                <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-red-400">
                  <AlertCircle size={14} />
                  {errors.targetName}
                </p>
              )}
            </div>

            {/* Rating */}
            <div>
              <label className="mb-3 block text-sm font-bold" style={labelStyle}>
                {t.rating}
              </label>

              <div
                className="flex items-center gap-2"
                onMouseLeave={() => setHoveredRating(0)}
              >
                {Array.from({ length: 5 }, (_, index) => {
                  const value = index + 1;
                  const active = value <= (hoveredRating || rating);

                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        setRating(value);
                        setErrors((previous) => ({
                          ...previous,
                          rating: "",
                        }));
                      }}
                      onMouseEnter={() => setHoveredRating(value)}
                      aria-label={`${value} ${isArabic ? "نجوم" : "stars"}`}
                      aria-pressed={rating === value}
                      className="rounded-lg p-1 transition-transform duration-200 hover:scale-110"
                    >
                      <Star
                        size={30}
                        fill={active ? "currentColor" : "none"}
                        className={
                          active
                            ? "text-[#FFAD42]"
                            : isDark
                              ? "text-slate-600"
                              : "text-slate-300"
                        }
                      />
                    </button>
                  );
                })}

                {rating > 0 && (
                  <span className="ms-2 text-sm font-bold text-[#FF9A4D]">
                    {rating}/5
                  </span>
                )}
              </div>

              {errors.rating && (
                <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-red-400">
                  <AlertCircle size={14} />
                  {errors.rating}
                </p>
              )}
            </div>

            {/* Comment */}
            <div>
              <label
                htmlFor="review-comment"
                className="mb-2 block text-sm font-bold"
                style={labelStyle}
              >
                {t.comment}
              </label>

              <textarea
                id="review-comment"
                rows={4}
                maxLength={1000}
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    comment: "",
                  }));
                }}
                placeholder={t.commentPlaceholder}
                className="w-full resize-y rounded-xl border px-4 py-3 text-sm leading-7 outline-none transition-all placeholder:text-slate-400 focus:border-[#F47C36] focus:ring-2 focus:ring-[#F47C36]/15"
                style={inputStyle}
              />

              <div className="mt-2 flex items-center justify-between gap-3">
                {errors.comment ? (
                  <p className="flex items-center gap-2 text-xs font-semibold text-red-400">
                    <AlertCircle size={14} />
                    {errors.comment}
                  </p>
                ) : (
                  <span
                    className="text-xs"
                    style={{
                      color: isDark ? "#8FA5B8" : "var(--wasla-text-secondary)",
                    }}
                  >
                    {isArabic ? "10 أحرف على الأقل" : "At least 10 characters"}
                  </span>
                )}

                <span
                  className="shrink-0 text-xs"
                  style={{
                    color: isDark ? "#8FA5B8" : "var(--wasla-text-secondary)",
                  }}
                >
                  {comment.length}/1000
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row"
              style={{
                borderColor: isDark
                  ? "rgba(148,180,204,0.15)"
                  : "var(--wasla-border)",
              }}
            >
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border px-5 py-3 text-sm font-bold transition-colors hover:bg-slate-500/10 sm:flex-1"
                style={{
                  borderColor: isDark
                    ? "rgba(148,180,204,0.2)"
                    : "var(--wasla-border)",
                  color: isDark ? "#C5D3DF" : "var(--wasla-text-secondary)",
                }}
              >
                {t.cancel}
              </button>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#F47C36] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#FF9955] active:scale-[0.98] sm:flex-1"
              >
                <Send size={17} />
                {t.submit}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
