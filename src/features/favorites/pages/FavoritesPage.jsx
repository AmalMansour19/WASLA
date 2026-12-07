
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Heart,
    Compass,
    MapPin,
    CheckCircle2,
    Bookmark,
} from "lucide-react";

import placesData from "../../../data/places-with-images.json";
import FavoriteCard from "../components/FavoriteCard.jsx";

import {
    getFavorites,
    removeFavorite,
} from "../../places/services/favoritesService.js";

import { useAuth } from "../../../app/contexts/AuthContext.jsx";
import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";

export default function FavoritesPage() {
    const navigate = useNavigate();

    const { user } = useAuth();
    const { language, theme } = usePreferences();

    const isArabic = language === "ar";
    const isDark = theme === "dark";

    const [favorites, setFavorites] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showToast, setShowToast] = useState(false);

    const translations = {
        eyebrow: isArabic ? "مساحتك الخاصة" : "YOUR COLLECTION",
        title: isArabic ? "أماكني المفضلة" : "My Favorites",
        subtitle: isArabic
            ? "الأماكن اللي اخترتيها وحفظتيها لرحلتك القادمة."
            : "The places you've saved for the journeys ahead.",
        savedPlaces: isArabic ? "مكان محفوظ" : "Saved places",
        emptyTitle: isArabic
            ? "لسه مفيش أماكن محفوظة"
            : "Your collection is waiting",
        emptyDescription: isArabic
            ? "ابدئي استكشاف الأماكن المميزة في مصر، واحفظي الأماكن اللي حبيتيها هنا."
            : "Discover beautiful places across Egypt and save the ones you'd love to visit.",
        exploreButton: isArabic ? "اكتشفي الأماكن" : "Explore places",
        success: isArabic
            ? "تمت إزالة المكان من المفضلة"
            : "Place removed from favorites",
        loading: isArabic
            ? "جاري تحميل الأماكن..."
            : "Loading your favorites...",
    };

    const colors = {
        page: isDark ? "#0B1D2B" : "#F7F9FC",
        surface: isDark ? "#122A3D" : "#FFFFFF",
        text: isDark ? "#F1F5F9" : "#183B56",
        muted: isDark ? "#A9BAC8" : "#718096",
        border: isDark
            ? "rgba(255,255,255,0.09)"
            : "#E8EDF2",
        soft: isDark ? "#18354B" : "#F0F4F7",
    };

    // Load favorites
    useEffect(() => {
        if (!user?.id) {
            setFavorites([]);
            setIsLoading(false);
            return;
        }

        const favoriteIds = getFavorites(user.id);

        setFavorites(
            Array.isArray(favoriteIds) ? favoriteIds : []
        );

        setIsLoading(false);
    }, [user?.id]);

    // Get favorite places
    const favoritePlaces = useMemo(() => {
        const favoriteIds = new Set(favorites);

        return placesData.filter((place) =>
            favoriteIds.has(place.id)
        );
    }, [favorites]);

    // Remove favorite
    const handleRemoveFavorite = useCallback(
        (placeId) => {
            if (!user?.id) return;

            removeFavorite(user.id, placeId);

            setFavorites((previous) =>
                previous.filter((id) => id !== placeId)
            );

            setShowToast(true);
        },
        [user?.id]
    );

    // Success message timer
    useEffect(() => {
        if (!showToast) return;

        const timeoutId = window.setTimeout(() => {
            setShowToast(false);
        }, 3000);

        return () => window.clearTimeout(timeoutId);
    }, [showToast]);

    // Navigate to place details
    const handleViewDetails = useCallback(
        (placeId) => {
            navigate(`/places/${placeId}`);
        },
        [navigate]
    );

    return (
        <main
            dir={isArabic ? "rtl" : "ltr"}
            className="-m-3 min-h-full overflow-x-hidden p-4 sm:-m-5 sm:p-6 lg:-m-7 lg:p-8 xl:-m-8"
            style={{
                backgroundColor: colors.page,
                color: colors.text,
            }}
        >
            <div className="mx-auto w-full max-w-[1450px]">

                {/* Page Header */}
                <section className="mb-8">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

                        {/* Title */}
                        <div className="min-w-0">
                            <div className="mb-3 flex items-center gap-2.5">
                                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F28A38]/10 text-[#F28A38]">
                                    <Heart size={18} strokeWidth={2} />
                                </span>

                                <span className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#F28A38]">
                                    {translations.eyebrow}
                                </span>
                            </div>

                            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-[34px]">
                                {translations.title}
                            </h1>

                            <p
                                className="mt-2 max-w-xl text-sm leading-7 sm:text-[15px]"
                                style={{ color: colors.muted }}
                            >
                                {translations.subtitle}
                            </p>
                        </div>

                        {/* Saved Places Counter */}
                        <div
                            className="flex w-fit shrink-0 items-center gap-3 rounded-xl border px-4 py-3"
                            style={{
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                            }}
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F28A38]/10 text-[#F28A38]">
                                <Bookmark size={19} />
                            </span>

                            <div>
                                <p className="text-xl font-extrabold leading-none">
                                    {favoritePlaces.length}
                                </p>

                                <p
                                    className="mt-1.5 text-xs font-medium"
                                    style={{ color: colors.muted }}
                                >
                                    {translations.savedPlaces}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div
                        className="mt-7 h-px w-full"
                        style={{ backgroundColor: colors.border }}
                    />
                </section>

                {/* Loading */}
                {isLoading ? (
                    <div className="flex min-h-[280px] items-center justify-center">
                        <div className="flex items-center gap-3">
                            <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#F28A38]/25 border-t-[#F28A38]" />

                            <p
                                className="text-sm font-medium"
                                style={{ color: colors.muted }}
                            >
                                {translations.loading}
                            </p>
                        </div>
                    </div>
                ) : favoritePlaces.length === 0 ? (
                    /* Empty State */
                    <section
                        className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border px-6 py-12 text-center"
                        style={{
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                        }}
                    >
                        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F28A38]/10 text-[#F28A38]">
                            <Heart size={29} strokeWidth={1.7} />
                        </div>

                        <h2 className="text-xl font-bold sm:text-2xl">
                            {translations.emptyTitle}
                        </h2>

                        <p
                            className="mt-3 max-w-md text-sm leading-7"
                            style={{ color: colors.muted }}
                        >
                            {translations.emptyDescription}
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/places")}
                            className="mt-7 flex items-center justify-center gap-2 rounded-xl bg-[#F28A38] px-5 py-3 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E87528] active:scale-[0.98]"
                        >
                            <Compass size={18} />
                            {translations.exploreButton}
                        </button>
                    </section>
                ) : (
                    /* Favorites Grid */
                    <section>
                        <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 xl:gap-6">
                            {favoritePlaces.map((place) => (
                                <FavoriteCard
                                    key={place.id}
                                    place={place}
                                    onRemove={handleRemoveFavorite}
                                    onViewDetails={handleViewDetails}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* Success Toast */}
            {showToast && (
                <div
                    dir={isArabic ? "rtl" : "ltr"}
                    role="status"
                    aria-live="polite"
                    className="fixed bottom-5 left-1/2 z-[110] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-xl border px-4 py-3 shadow-xl"
                    style={{
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        color: colors.text,
                    }}
                >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                        <CheckCircle2 size={19} />
                    </span>

                    <p className="text-sm font-semibold">
                        {translations.success}
                    </p>
                </div>
            )}
        </main>
    );
}
