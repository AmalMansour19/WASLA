
import { memo, useCallback, useState } from "react";
import {
    MapPin,
    Heart,
    ArrowUpRight,
    X,
    HeartOff,
    Sparkles,
} from "lucide-react";

import { getCategoryLabel } from "../../places/utils/categoryTranslations.js";
import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";

const TEXT = {
    ar: {
        removeTitle: "إزالة من المفضلة؟",
        removeDescription: "هل أنتِ متأكدة إنك عايزة تشيلي المكان ده من المفضلة؟",
        cancel: "إلغاء",
        remove: "إزالة المكان",
        details: "اكتشفي المكان",
        close: "إغلاق",
        noImage: "لا توجد صورة",
        country: "مصر",
        saved: "من الأماكن المفضلة",
    },
    en: {
        removeTitle: "Remove from favorites?",
        removeDescription: "Are you sure you want to remove this place from your favorites?",
        cancel: "Cancel",
        remove: "Remove place",
        details: "Explore destination",
        close: "Close",
        noImage: "No image available",
        country: "Egypt",
        saved: "YOUR FAVORITE",
    },
};

function ConfirmModal({
    open,
    placeId,
    placeName,
    isArabic,
    isDark,
    t,
    onCancel,
    onConfirm,
}) {
    const surface = isDark ? "#142B3D" : "#FFFFFF";
    const text = isDark ? "#F1F5F9" : "#183B56";
    const muted = isDark ? "#A9BAC8" : "#718096";
    const border = isDark ? "rgba(255,255,255,0.10)" : "#E8EDF2";

    return (
        <div
            dir={isArabic ? "rtl" : "ltr"}
            aria-hidden={!open}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onCancel();
            }}
            className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#071727]/55 p-4 backdrop-blur-[3px] transition-all duration-200 ${
                open
                    ? "visible opacity-100"
                    : "invisible pointer-events-none opacity-0"
            }`}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={`remove-favorite-title-${placeId}`}
                style={{
                    backgroundColor: surface,
                    color: text,
                    borderColor: border,
                }}
                className={`w-full max-w-[380px] overflow-hidden rounded-2xl border shadow-2xl transition-all duration-200 ${
                    open
                        ? "translate-y-0 scale-100"
                        : "translate-y-2 scale-[0.98]"
                }`}
            >
                <div className="h-1 bg-gradient-to-r from-[#F28A38] to-[#FFB36B]" />

                <div className="p-5 sm:p-6">
                    <div className="mb-5 flex items-center justify-between">
                        <span className="text-xs font-black tracking-[0.18em] text-[#F28A38]">
                            WASLA
                        </span>

                        <button
                            type="button"
                            onClick={onCancel}
                            aria-label={t.close}
                            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
                            style={{ color: muted }}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <div className="mb-4 flex justify-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F28A38]/10 text-[#F28A38]">
                            <HeartOff size={23} strokeWidth={1.8} />
                        </div>
                    </div>

                    <div className="mb-6 text-center">
                        <h3
                            id={`remove-favorite-title-${placeId}`}
                            className="mb-2 text-lg font-bold"
                        >
                            {t.removeTitle}
                        </h3>

                        <p
                            className="text-sm leading-6"
                            style={{ color: muted }}
                        >
                            {t.removeDescription}
                        </p>

                        <div
                            className="mt-4 rounded-xl border px-3 py-3 text-sm font-semibold"
                            style={{
                                backgroundColor: isDark ? "#102538" : "#F7F9FC",
                                borderColor: border,
                                color: text,
                            }}
                        >
                            {placeName}
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex-1 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                            style={{
                                borderColor: border,
                                color: text,
                            }}
                        >
                            {t.cancel}
                        </button>

                        <button
                            type="button"
                            onClick={onConfirm}
                            className="flex-1 rounded-xl bg-[#F28A38] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#E87528] active:scale-[0.98]"
                        >
                            {t.remove}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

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

    const colors = {
        card: isDark ? "#142B3D" : "#FFFFFF",
        text: isDark ? "#F1F5F9" : "#183B56",
        muted: isDark ? "#A9BAC8" : "#718096",
        border: isDark
            ? "rgba(255,255,255,0.10)"
            : "#E8EDF3",
        imageBackground: isDark ? "#0D2030" : "#EEF2F5",
        button: isDark ? "#244D70" : "#183B56",
    };

    const placeName = isArabic
        ? place.nameAr || place.nameEn
        : place.nameEn || place.nameAr;

    const governorate = isArabic
        ? place.governorateAr || place.governorate
        : place.governorate || place.governorateAr;

    const categoryLabel = getCategoryLabel(place.category, language);

    const openConfirm = useCallback(() => {
        setShowConfirm(true);
    }, []);

    const closeConfirm = useCallback(() => {
        setShowConfirm(false);
    }, []);

    const handleRemove = useCallback(() => {
        onRemove(place.id);
        setShowConfirm(false);
    }, [onRemove, place.id]);

    return (
        <>
            <article
                dir={isArabic ? "rtl" : "ltr"}
                style={{
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.text,
                }}
                className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border shadow-[0_5px_20px_rgba(24,59,86,0.07)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#F28A38]/50 hover:shadow-[0_16px_34px_rgba(24,59,86,0.13)]"
            >
                {/* Image */}
                <div
                    className="relative h-[220px] shrink-0 overflow-hidden sm:h-[240px]"
                    style={{ backgroundColor: colors.imageBackground }}
                >
                    {place.imageUrl ? (
                        <img
                            src={place.imageUrl}
                            alt={placeName || "Favorite place"}
                            loading="lazy"
                            decoding="async"
                            draggable="false"
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center text-sm text-slate-400">
                            {t.noImage}
                        </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102B40]/35 via-transparent to-[#102B40]/10" />

                    {/* Favorite label */}
                    <div className="absolute start-4 top-4 flex items-center gap-1.5 rounded-full border border-white/40 bg-white/90 px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-[#183B56] shadow-sm backdrop-blur-md">
                        <Sparkles size={12} className="text-[#F28A38]" />
                        {t.saved}
                    </div>

                    {/* Remove button */}
                    <button
                        type="button"
                        onClick={openConfirm}
                        aria-label={t.removeTitle}
                        title={t.removeTitle}
                        className="absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-white/90 text-[#E87555] shadow-md backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-[#F28A38] hover:text-white active:scale-95"
                    >
                        <Heart size={18} fill="currentColor" strokeWidth={1.8} />
                    </button>

                    {/* Category */}
                    <span className="absolute bottom-4 start-4 max-w-[78%] truncate rounded-lg bg-[#183B56]/90 px-3.5 py-1.5 text-[11px] font-bold text-white shadow-md backdrop-blur-sm">
                        {categoryLabel}
                    </span>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5 sm:p-5">
                    <div className="mb-2 flex items-center gap-2">
                        <span className="h-[3px] w-7 rounded-full bg-[#F28A38] transition-all duration-300 group-hover:w-12" />
                        <span className="text-[10px] font-extrabold tracking-[0.13em] text-[#F28A38]">
                            WASLA DISCOVERY
                        </span>
                    </div>

                    <h3
                        className="line-clamp-2 min-h-[52px] text-[18px] font-extrabold leading-7 tracking-[-0.3px]"
                        style={{ color: colors.text }}
                    >
                        {placeName}
                    </h3>

                    <div
                        className="mt-2 flex min-w-0 items-center gap-2 text-[13px] font-medium"
                        style={{ color: colors.muted }}
                    >
                        <MapPin
                            size={16}
                            className="shrink-0 text-[#F28A38]"
                            strokeWidth={2.2}
                        />
                        <span className="truncate">
                            {governorate || (isArabic ? "مصر" : "Egypt")}
                        </span>
                    </div>

                    <div
                        className="mt-5 border-t pt-4"
                        style={{ borderColor: colors.border }}
                    >
                        <button
                            type="button"
                            onClick={() => onViewDetails(place.id)}
                            className="flex min-h-[46px] w-full items-center justify-between rounded-xl px-4 text-sm font-bold text-white transition-all duration-300 hover:bg-[#F28A38] active:scale-[0.98]"
                            style={{ backgroundColor: colors.button }}
                        >
                            <span>{t.details}</span>

                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition-all duration-300 group-hover:translate-x-0.5 group-hover:bg-white/25">
                                <ArrowUpRight
                                    size={16}
                                    className={isArabic ? "rotate-[-90deg]" : ""}
                                />
                            </span>
                        </button>
                    </div>
                </div>
            </article>

            <ConfirmModal
                open={showConfirm}
                placeId={place.id}
                placeName={placeName}
                isArabic={isArabic}
                isDark={isDark}
                t={t}
                onCancel={closeConfirm}
                onConfirm={handleRemove}
            />
        </>
    );
});

export default FavoriteCard;
