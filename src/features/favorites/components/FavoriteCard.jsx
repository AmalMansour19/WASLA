import { memo, useCallback, useState } from "react";
import { MapPin, Heart, ArrowUpRight, X, HeartOff } from "lucide-react";

import { getCategoryLabel } from "../../places/utils/categoryTranslations.js";
import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";

/* ---------------------------------- */
/* Constants                          */
/* ---------------------------------- */

const EASE = "[transition-timing-function:cubic-bezier(0.22,1,0.36,1)]";
const SOFT_EASE = "[transition-timing-function:cubic-bezier(0.25,0.8,0.25,1)]";

const TEXT = {
  ar: {
    removeTitle: "إزالة من المفضلة؟",
    removeDescription: "هل أنتِ متأكدة إنك عايزة تشيلي المكان ده من المفضلة؟",
    cancel: "إلغاء",
    remove: "إزالة",
    details: "عرض التفاصيل",
    close: "إغلاق",
  },
  en: {
    removeTitle: "Remove from Favorites?",
    removeDescription:
      "Are you sure you want to remove this place from your favorites?",
    cancel: "Cancel",
    remove: "Remove",
    details: "View Details",
    close: "Close",
  },
};

/* ---------------------------------- */
/* Theme helpers                      */
/* ---------------------------------- */

const pick = (isDark, dark, light) => (isDark ? dark : light);

const getStyles = (isDark) => ({
  card: {
    background: pick(
      isDark,
      "linear-gradient(145deg, rgba(19,43,64,0.94), rgba(10,27,43,0.88))",
      "color-mix(in srgb, var(--wasla-surface) 35%, transparent)"
    ),
    borderColor: pick(
      isDark,
      "rgba(148,180,204,0.17)",
      "color-mix(in srgb, var(--wasla-border) 75%, transparent)"
    ),
    boxShadow: pick(isDark, "0 15px 40px rgba(0,0,0,0.28)", "var(--wasla-shadow)"),
    color: pick(isDark, "#F1F5F9", "var(--wasla-text)"),
  },
  badge: {
    backgroundColor: pick(isDark, "rgba(13,35,54,0.88)", "rgba(20,39,55,0.68)"),
    borderColor: "rgba(255,255,255,0.2)",
  },
  title: { color: pick(isDark, "#F8FAFC", "var(--wasla-primary)") },
  location: { color: pick(isDark, "#AFC2D2", "var(--wasla-text-secondary)") },
  overlay: { backgroundColor: "rgba(3,12,22,0.78)" },
  dialog: {
    background: pick(
      isDark,
      "linear-gradient(145deg, #193750, #0B2032)",
      "var(--wasla-surface)"
    ),
    borderColor: pick(isDark, "rgba(255,138,50,0.25)", "var(--wasla-border)"),
    color: pick(isDark, "#F8FAFC", "var(--wasla-text)"),
    boxShadow: "0 25px 70px rgba(0,0,0,0.45)",
  },
  closeButton: { color: pick(isDark, "#D5E2EC", "var(--wasla-muted)") },
  dialogTitle: { color: pick(isDark, "#FFFFFF", "var(--wasla-primary)") },
  dialogText: { color: pick(isDark, "#B5C7D6", "var(--wasla-text-secondary)") },
  placeBox: {
    backgroundColor: pick(
      isDark,
      "rgba(255,255,255,0.05)",
      "var(--wasla-surface-alt)"
    ),
    borderColor: pick(isDark, "rgba(255,255,255,0.1)", "var(--wasla-border)"),
    color: pick(isDark, "#F1F5F9", "var(--wasla-text)"),
  },
  cancelButton: {
    backgroundColor: pick(
      isDark,
      "rgba(255,255,255,0.07)",
      "var(--wasla-primary-soft)"
    ),
    borderColor: pick(isDark, "rgba(255,255,255,0.14)", "var(--wasla-border)"),
    color: pick(isDark, "#E2E8F0", "var(--wasla-primary)"),
  },
});

/* ---------------------------------- */
/* Confirmation modal                 */
/* ---------------------------------- */

function ConfirmModal({
  open,
  placeId,
  placeName,
  isArabic,
  isDark,
  styles,
  t,
  onCancel,
  onConfirm,
}) {
  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      aria-hidden={!open}
      style={styles.overlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
      className={`fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-sm transition-[opacity,visibility] duration-300 ${EASE} ${
        open ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`remove-favorite-title-${placeId}`}
        style={styles.dialog}
        className={`w-full max-w-[350px] transform-gpu rounded-3xl border p-5 shadow-2xl transition-[transform,opacity] duration-300 ${EASE} ${
          open ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-95 opacity-0"
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm font-extrabold tracking-wider text-[#FF9A4D]">
            WASLA
          </span>

          <button
            type="button"
            onClick={onCancel}
            aria-label={t.close}
            style={styles.closeButton}
            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-300 hover:bg-white/10"
          >
            <X size={17} />
          </button>
        </div>

        <div className="mb-4 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF8A32]/15 text-[#FF9A4D] shadow-[0_0_25px_rgba(255,138,50,0.12)]">
            <HeartOff size={25} />
          </div>
        </div>

        <div className="mb-5 text-center">
          <h3
            id={`remove-favorite-title-${placeId}`}
            className="mb-2 text-base font-extrabold"
            style={styles.dialogTitle}
          >
            {t.removeTitle}
          </h3>

          <p className="text-xs leading-6" style={styles.dialogText}>
            {t.removeDescription}
          </p>

          <div
            className="mt-3 rounded-xl border px-3 py-2.5 text-sm font-bold"
            style={styles.placeBox}
          >
            {placeName}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            style={styles.cancelButton}
            className="flex-1 rounded-xl border px-3 py-2.5 text-sm font-bold transition-[filter] duration-300 hover:brightness-110"
          >
            {t.cancel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 rounded-xl bg-[#F47C36] px-3 py-2.5 text-sm font-bold text-white transition-[background-color,box-shadow] duration-300 ${EASE} hover:bg-[#FF9955] hover:shadow-lg hover:shadow-orange-500/20`}
          >
            {t.remove}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- */
/* Card                               */
/* ---------------------------------- */

const FavoriteCard = memo(function FavoriteCard({
  place,
  onRemove,
  onViewDetails,
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const { language, theme } = usePreferences();

  const isArabic = language === "ar";
  const isDark = theme === "dark";
  const t = isArabic ? TEXT.ar : TEXT.en;
  const styles = getStyles(isDark);

  const placeName = isArabic
    ? place.nameAr || place.nameEn
    : place.nameEn || place.nameAr;

  const governorate = isArabic
    ? place.governorateAr || place.governorate
    : place.governorate || place.governorateAr;

  const categoryLabel = getCategoryLabel(place.category, language);

  const openConfirm = useCallback(() => setShowConfirm(true), []);
  const closeConfirm = useCallback(() => setShowConfirm(false), []);

  const handleRemove = useCallback(() => {
    onRemove(place.id);
    setShowConfirm(false);
  }, [onRemove, place.id]);

  return (
    <>
      <div className="group relative min-w-0">
        {/* Hover shadow: fades via opacity (cheap) instead of animating box-shadow */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-[26px] opacity-0 shadow-[0_18px_40px_rgba(0,0,0,0.25)] transition-[opacity,transform] duration-500 ${SOFT_EASE} group-hover:-translate-y-1 group-hover:opacity-100`}
        />

        <article
          dir={isArabic ? "rtl" : "ltr"}
          style={styles.card}
          className={`relative min-w-0 transform-gpu overflow-hidden rounded-[26px] border backdrop-blur-xl transition-[transform,border-color] duration-500 ${SOFT_EASE} group-hover:-translate-y-1 group-hover:border-[#FF8A32]/50`}
        >
          {/* Image */}
          <div className="relative block h-56 overflow-hidden bg-[#10243A] sm:h-64">
            <img
              src={place.imageUrl}
              alt={placeName || "Favorite place"}
              loading="lazy"
              decoding="async"
              draggable="false"
              className="block h-full w-full object-cover object-center"
              style={{ verticalAlign: "top" }}
            />

            <div
              className={`pointer-events-none absolute inset-0 ${
                isDark
                  ? "bg-gradient-to-t from-[#071727]/85 via-[#071727]/10 to-black/10"
                  : "bg-gradient-to-t from-black/40 via-transparent to-black/10"
              }`}
            />

            {/* Category */}
            <span
              style={styles.badge}
              className="absolute start-4 top-4 max-w-[70%] truncate rounded-full border px-4 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-xl"
            >
              {categoryLabel}
            </span>

            {/* Remove */}
            <button
              type="button"
              onClick={openConfirm}
              aria-label={t.removeTitle}
              style={styles.badge}
              className={`absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border text-white shadow-lg backdrop-blur-xl transition-[background-color,border-color,transform] duration-300 ${EASE} hover:border-[#F47C36] hover:bg-[#F47C36] active:scale-90`}
            >
              <Heart size={19} fill="currentColor" />
            </button>
          </div>

          {/* Details */}
          <div className="p-5 sm:p-6">
            <h3
              className="mb-3 line-clamp-2 text-xl font-extrabold leading-snug sm:text-2xl"
              style={styles.title}
            >
              {placeName}
            </h3>

            <div
              className="mb-5 flex min-w-0 items-center gap-2 text-sm font-medium"
              style={styles.location}
            >
              <MapPin size={17} className="shrink-0" style={{ color: "#FF9A4D" }} />
              <span className="truncate">{governorate}</span>
            </div>

            <button
              type="button"
              onClick={() => onViewDetails(place.id)}
              className={`flex w-full transform-gpu items-center justify-center gap-2 rounded-xl border border-[#FF8A32] bg-[#F47C36] px-4 py-3 text-sm font-bold text-white shadow-md shadow-[#F47C36]/20 transition-[transform,background-color,box-shadow] duration-300 ${EASE} hover:-translate-y-0.5 hover:bg-[#FF9955] hover:shadow-lg hover:shadow-[#F47C36]/30 active:scale-[0.98]`}
            >
              {t.details}
              <ArrowUpRight size={17} className={isArabic ? "rotate-[-90deg]" : ""} />
            </button>
          </div>
        </article>
      </div>

      <ConfirmModal
        open={showConfirm}
        placeId={place.id}
        placeName={placeName}
        isArabic={isArabic}
        isDark={isDark}
        styles={styles}
        t={t}
        onCancel={closeConfirm}
        onConfirm={handleRemove}
      />
    </>
  );
});

export default FavoriteCard;