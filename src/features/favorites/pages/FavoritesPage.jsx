
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  Compass,
  MapPin,
  CheckCircle2,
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
    eyebrow: isArabic ? "مجموعتي الخاصة" : "MY PERSONAL COLLECTION",
    title: isArabic ? "أماكني المفضلة" : "My Favorites",
    subtitle: isArabic
      ? "كل الأماكن اللي حبيتها وحفظتها، جاهزة لاكتشافك القادم."
      : "All the places you love and saved, ready for your next discovery.",
    savedPlaces: isArabic ? "أماكن محفوظة" : "Saved Places",
    emptyTitle: isArabic
      ? "لسه مفيش أماكن في المفضلة"
      : "No Favorites Yet",
    emptyDescription: isArabic
      ? "ابدئي اكتشاف الأماكن المميزة في مصر واحفظي الأماكن اللي حبيتيها هنا."
      : "Start exploring amazing places in Egypt and save the ones you love here.",
    exploreButton: isArabic ? "اكتشفي الأماكن" : "Explore Places",
    success: isArabic
      ? "تمت إزالة المكان من المفضلة بنجاح"
      : "Place removed from favorites successfully",
    loading: isArabic ? "جاري تحميل المفضلة..." : "Loading your favorites...",
  };

  useEffect(() => {
    if (!user?.id) {
      setFavorites([]);
      setIsLoading(false);
      return;
    }

    const favoriteIds = getFavorites(user.id);
    setFavorites(Array.isArray(favoriteIds) ? favoriteIds : []);
    setIsLoading(false);
  }, [user?.id]);

  const favoritePlaces = useMemo(() => {
    const favoriteIds = new Set(favorites);
    return placesData.filter((place) => favoriteIds.has(place.id));
  }, [favorites]);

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

  useEffect(() => {
    if (!showToast) return;

    const timeoutId = window.setTimeout(() => {
      setShowToast(false);
    }, 3000);

    return () => window.clearTimeout(timeoutId);
  }, [showToast]);

  const handleViewDetails = useCallback(
    (placeId) => {
      navigate(`/places/${placeId}`);
    },
    [navigate]
  );

  const backgroundImage =
    placesData.find((place) => place.imageUrl)?.imageUrl || "";

  const pageBackground = isDark
  ? "linear-gradient(135deg, rgba(5,18,31,0.94), rgba(10,31,49,0.91) 50%, rgba(5,18,31,0.96))"
  : "color-mix(in srgb, var(--wasla-background) 60%, transparent)";

  const panelStyle = {
    background: isDark
      ? "linear-gradient(145deg, rgba(21,48,70,0.88), rgba(10,29,46,0.91))"
      : "color-mix(in srgb, var(--wasla-surface) 55%, transparent)",
    borderColor: isDark
      ? "rgba(148,180,204,0.18)"
      : "var(--wasla-border)",
    boxShadow: isDark
      ? "0 18px 45px rgba(0,0,0,0.24)"
      : "0 10px 30px rgba(0,0,0,0.08)",
  };

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="relative isolate -m-4 min-h-full overflow-hidden p-4 sm:-m-6 sm:p-6 lg:-m-8 lg:p-8"
      style={{
        color: isDark ? "#F1F5F9" : "var(--wasla-text)",
        backgroundColor: isDark ? "#071727" : "var(--wasla-background)",
      }}
    >
      <style>
        {`
          @keyframes favoritesBackgroundZoom {
            0% { transform: scale(1); }
            50% { transform: scale(1.2); }
            100% { transform: scale(1); }
          }

          .favorites-background-motion {
            animation: favoritesBackgroundZoom 25s ease-in-out infinite;
            transform-origin: center center;
            will-change: transform;
          }

          @media (prefers-reduced-motion: reduce) {
            .favorites-background-motion {
              animation: none;
              transform: scale(1);
            }
          }
        `}
      </style>

      {/* Animated Background */}
      <div
        aria-hidden="true"
        className="favorites-background-motion pointer-events-none absolute inset-0 -z-20 bg-cover bg-center"
        style={{
          backgroundImage: `url("${backgroundImage}")`,
        }}
      />

      {/* Theme Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background: pageBackground,
        }}
      />

      {/* Decorative Lights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-24 top-20 -z-10 h-72 w-72 rounded-full blur-3xl"
        style={{
          backgroundColor: isDark
            ? "rgba(255,138,50,0.10)"
            : "rgba(244,124,54,0.12)",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 bottom-20 -z-10 h-80 w-80 rounded-full blur-3xl"
        style={{
          backgroundColor: isDark
            ? "rgba(40,100,145,0.17)"
            : "rgba(24,59,86,0.12)",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1600px]">
        {/* Header */}
        <section className="mb-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-3">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border"
                style={{
                  backgroundColor: isDark
                    ? "rgba(255,138,50,0.13)"
                    : "rgba(244,124,54,0.14)",
                  borderColor: "rgba(255,138,50,0.3)",
                  color: "#FF9A4D",
                  boxShadow: isDark
                    ? "0 5px 20px rgba(255,138,50,0.08)"
                    : "none",
                }}
              >
                <Heart size={21} fill="currentColor" />
              </span>

              <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#FF9A4D]">
                {translations.eyebrow}
              </span>
            </div>

            <h1
              className="mb-2 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl"
              style={{
                color: isDark ? "#F8FAFC" : "var(--wasla-primary)",
              }}
            >
              {translations.title}
            </h1>

            <p
              className="max-w-2xl text-sm leading-7 sm:text-base"
              style={{
                color: isDark ? "#B4C5D4" : "var(--wasla-text-secondary)",
              }}
            >
              {translations.subtitle}
            </p>
          </div>

          {/* Counter */}
          <div
            className="flex w-fit shrink-0 items-center gap-4 rounded-2xl border px-5 py-4 backdrop-blur-xl"
            style={panelStyle}
          >
            <span
              className="flex h-12 w-12 items-center justify-center rounded-xl"
              style={{
                backgroundColor: isDark
                  ? "rgba(255,138,50,0.13)"
                  : "var(--wasla-primary-soft)",
                color: isDark ? "#FF9A4D" : "var(--wasla-primary)",
              }}
            >
              <MapPin size={22} />
            </span>

            <div>
              <p
                className="text-2xl font-extrabold leading-tight"
                style={{
                  color: isDark ? "#FFFFFF" : "var(--wasla-primary)",
                }}
              >
                {favoritePlaces.length}
              </p>

              <p
                className="mt-1 text-xs font-semibold"
                style={{
                  color: isDark ? "#AFC2D2" : "var(--wasla-text-secondary)",
                }}
              >
                {translations.savedPlaces}
              </p>
            </div>
          </div>
        </section>

        <div
          className="mb-8 h-px w-full"
          style={{
            background: isDark
              ? "linear-gradient(to right, transparent, rgba(148,180,204,0.25), transparent)"
              : "var(--wasla-border)",
          }}
        />

        {/* Loading */}
        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center">
            <p
              className="text-sm font-semibold"
              style={{
                color: isDark ? "#B4C5D4" : "var(--wasla-text-secondary)",
              }}
            >
              {translations.loading}
            </p>
          </div>
        ) : favoritePlaces.length === 0 ? (
          /* Empty State */
          <section
            className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border px-6 py-12 text-center backdrop-blur-xl"
            style={panelStyle}
          >
            <div
              className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl"
              style={{
                backgroundColor: isDark
                  ? "rgba(255,138,50,0.13)"
                  : "var(--wasla-accent-soft)",
                color: "#FF9A4D",
                boxShadow: isDark
                  ? "0 0 35px rgba(255,138,50,0.12)"
                  : "none",
              }}
            >
              <Heart size={36} />
            </div>

            <h2
              className="mb-3 text-xl font-extrabold sm:text-2xl"
              style={{
                color: isDark ? "#F8FAFC" : "var(--wasla-primary)",
              }}
            >
              {translations.emptyTitle}
            </h2>

            <p
              className="mb-7 max-w-md text-sm leading-7"
              style={{
                color: isDark ? "#B4C5D4" : "var(--wasla-text-secondary)",
              }}
            >
              {translations.emptyDescription}
            </p>

            <button
              type="button"
              onClick={() => navigate("/places")}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#F47C36] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#FF9955] hover:shadow-orange-500/30 active:scale-[0.98]"
            >
              <Compass size={18} />
              {translations.exploreButton}
            </button>
          </section>
        ) : (
          /* Favorites Grid */
          <section className="w-full">
            <div className="grid w-full grid-cols-1 items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3 xl:gap-7">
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
          className="fixed bottom-6 left-1/2 z-[110] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border px-5 py-4 shadow-xl backdrop-blur-xl"
          dir={isArabic ? "rtl" : "ltr"}
          role="status"
          aria-live="polite"
          style={{
            background: isDark
              ? "linear-gradient(145deg, #193750, #0B2032)"
              : "var(--wasla-surface)",
            borderColor: isDark
              ? "rgba(148,180,204,0.2)"
              : "var(--wasla-border)",
            color: isDark ? "#F1F5F9" : "var(--wasla-text)",
            boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
          }}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF8A32]/15 text-[#FF9A4D]">
            <CheckCircle2 size={20} />
          </span>

          <p className="text-sm font-semibold">{translations.success}</p>
        </div>
      )}
    </main>
  );
}
