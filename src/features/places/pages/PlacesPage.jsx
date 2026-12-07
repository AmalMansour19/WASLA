
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import placesData from "../../../data/places-with-images.json";

import { getDestinationMeta } from "../data/mockDestinationMeta.js";
import { getCategoryLabel } from "../utils/categoryTranslations.js";
import {
  getFavorites,
  addFavorite,
  removeFavorite,
} from "../services/favoritesService.js";

import { useAuth } from "../../../app/contexts/AuthContext.jsx";
import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";

/* ========================================
   Constants & Helpers
======================================== */

const ITEMS_PER_PAGE = 12;

const GOVERNORATE_NAMES = {
  Alexandria: { ar: "الإسكندرية", en: "Alexandria" },
  "الإسكندرية": { ar: "الإسكندرية", en: "Alexandria" },
  Aswan: { ar: "أسوان", en: "Aswan" },
  "أسوان": { ar: "أسوان", en: "Aswan" },
  Cairo: { ar: "القاهرة", en: "Cairo" },
  "القاهرة": { ar: "القاهرة", en: "Cairo" },
  Giza: { ar: "الجيزة", en: "Giza" },
  "الجيزة": { ar: "الجيزة", en: "Giza" },
  Luxor: { ar: "الأقصر", en: "Luxor" },
  "الأقصر": { ar: "الأقصر", en: "Luxor" },
  "Red Sea": { ar: "البحر الأحمر", en: "Red Sea" },
  "البحر الأحمر": { ar: "البحر الأحمر", en: "Red Sea" },
  Beheira: { ar: "البحيرة", en: "Beheira" },
  "البحيرة": { ar: "البحيرة", en: "Beheira" },
};

const PRICE_RANGES = [
  { value: "all", min: 0, max: Infinity, labelEn: "All prices", labelAr: "كل الأسعار" },
  { value: "100-200", min: 100, max: 200, labelEn: "EGP 100 – 200", labelAr: "100 – 200 جنيه" },
  { value: "201-300", min: 201, max: 300, labelEn: "EGP 201 – 300", labelAr: "201 – 300 جنيه" },
  { value: "301-500", min: 301, max: 500, labelEn: "EGP 301 – 500", labelAr: "301 – 500 جنيه" },
  { value: "501-650", min: 501, max: 650, labelEn: "EGP 501 – 650", labelAr: "501 – 650 جنيه" },
];

const RATING_OPTIONS = [
  { value: "all", labelEn: "All ratings", labelAr: "كل التقييمات" },
  { value: "4.5", labelEn: "4.5 and above", labelAr: "4.5 فأعلى" },
  { value: "4", labelEn: "4.0 and above", labelAr: "4 فأعلى" },
  { value: "3.5", labelEn: "3.5 and above", labelAr: "3.5 فأعلى" },
];

const SORT_OPTIONS = [
  { value: "popular", labelEn: "Most Popular", labelAr: "الأكثر شهرة" },
  { value: "rating", labelEn: "Top Rated", labelAr: "الأعلى تقييمًا" },
  { value: "price-low", labelEn: "Price: Low to High", labelAr: "السعر: من الأقل للأعلى" },
  { value: "price-high", labelEn: "Price: High to Low", labelAr: "السعر: من الأعلى للأقل" },
];

const getPlaceName = (place, language) =>
  language === "ar"
    ? place.nameAr || place.nameEn || ""
    : place.nameEn || place.nameAr || "";

const getPlaceDescription = (place, language) =>
  language === "ar"
    ? place.descriptionAr || place.descriptionEn || ""
    : place.descriptionEn || place.descriptionAr || "";

const normalizeGovernorate = (value = "") => {
  const normalized = value.trim().toLowerCase();

  const aliases = {
    alexandria: "alexandria",
    "الإسكندرية": "alexandria",
    aswan: "aswan",
    "أسوان": "aswan",
    cairo: "cairo",
    "القاهرة": "cairo",
    giza: "giza",
    "الجيزة": "giza",
    luxor: "luxor",
    "الأقصر": "luxor",
    "red sea": "red sea",
    "البحر الأحمر": "red sea",
    beheira: "beheira",
    "البحيرة": "beheira",
  };

  return aliases[normalized] || normalized;
};

const getGovernorateLabel = (value, language) => {
  const names = GOVERNORATE_NAMES[value];

  if (names) return names[language] || names.en;

  const normalized = normalizeGovernorate(value);
  const matchingNames = Object.values(GOVERNORATE_NAMES).find(
    (item) => normalizeGovernorate(item.en) === normalized
  );

  return matchingNames?.[language] || value;
};

const getCategoryName = (category, language) =>
  getCategoryLabel(category, language) || category?.replaceAll("_", " ") || "";

const getPriceRange = (value) =>
  PRICE_RANGES.find((range) => range.value === value) || PRICE_RANGES[0];

/* ========================================
   Icon
======================================== */

const Icon = ({ name, className = "h-5 w-5" }) => {
  const icons = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    location: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    category: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="8" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
        <rect x="13" y="13" width="8" height="8" rx="2" />
      </>
    ),
    price: (
      <>
        <path d="M12 2v20" />
        <path d="M17 5H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H7" />
      </>
    ),
    star: (
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    map: (
      <>
        <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" />
        <path d="M9 3v15m6-12v15" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </>
    ),
    reset: (
      <>
        <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" />
        <path d="M3 3v5h5" />
      </>
    ),
    close: <path d="m18 6-12 12M6 6l12 12" />,
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    list: (
      <>
        <path d="M9 6h12M9 12h12M9 18h12" />
        <circle cx="4" cy="6" r="1" />
        <circle cx="4" cy="12" r="1" />
        <circle cx="4" cy="18" r="1" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    chevron: <path d="m6 9 6 6 6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {icons[name] || null}
    </svg>
  );
};

/* ========================================
   Form Select
======================================== */

const SelectField = ({
  value,
  onChange,
  options,
  placeholder,
  dark = false,
}) => (
  <div className="relative min-w-0">
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`w-full appearance-none rounded-xl border py-3 pl-3 pr-9 text-sm font-semibold outline-none transition focus:border-[#0B2545] focus:ring-2 focus:ring-[#0B2545]/10 ${dark
          ? "border-white/20 bg-white/10 text-white"
          : "border-[#EEE9E2] bg-white text-[#333]"
        }`}
    >
      {placeholder && <option value="all">{placeholder}</option>}
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
          className="bg-white text-[#333]"
        >
          {option.label}
        </option>
      ))}
    </select>

    <Icon
      name="chevron"
      className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 ${dark ? "text-white/70" : "text-[#888]"
        }`}
    />
  </div>
);

/* ========================================
   Filter Section
======================================== */

const FilterSection = ({ title, children, dark = false }) => (
  <div className="border-b border-[#EEE9E2] pb-5 last:border-0">
    <h3
      className={`mb-3 text-sm font-extrabold ${dark ? "text-white" : "text-[#1A1A1A]"
        }`}
    >
      {title}
    </h3>
    {children}
  </div>
);

/* ========================================
   Destination Card
======================================== */

const DestinationCard = ({
  place,
  meta,
  isFavorite,
  onFavorite,
  onViewDetails,
  language,
  view,
  theme,
}) => {
  const isArabic = language === "ar";
  const isDark = theme === "dark";

  const name = getPlaceName(place, language);
  const description = getPlaceDescription(place, language);
  const governorate = getGovernorateLabel(place.governorate, language);
  const category = getCategoryName(place.category, language);
  const isTopRated = meta.rating >= 4.7;

  const labels = isArabic
    ? {
      topRated: "الأعلى تقييمًا",
      entryPrice: "يبدأ من",
      reviews: "تقييم",
      viewDetails: "عرض التفاصيل",
      viewMap: "الخريطة",
      addFavorite: "إضافة للمفضلة",
      removeFavorite: "إزالة من المفضلة",
    }
    : {
      topRated: "Top Rated",
      entryPrice: "From",
      reviews: "reviews",
      viewDetails: "View Details",
      viewMap: "Map",
      addFavorite: "Add to favorites",
      removeFavorite: "Remove from favorites",
    };

  return (
    <article
      data-place-card
      dir={isArabic ? "rtl" : "ltr"}
      className={`group flex h-full overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-1 hover:shadow-xl ${isDark
          ? "border-white/10 bg-[#172B40] hover:border-white/20"
          : "border-[#EEE9E2] bg-white hover:border-[#D8DDE5]"
        } ${view === "list"
          ? "flex-col sm:flex-row"
          : "flex-col"
        }`}
    >
      <div
        className={`relative shrink-0 overflow-hidden bg-[#E8EDF5] ${view === "list"
            ? "h-52 sm:h-auto sm:w-64"
            : "h-48 w-full"
          }`}
      >
        <img
          src={place.imageUrl}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />

        {isTopRated && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#F5A623] px-3 py-1.5 text-[11px] font-extrabold text-[#30220A] shadow">
            <Icon name="star" className="h-3.5 w-3.5 fill-current" />
            {labels.topRated}
          </span>
        )}

        <button
          type="button"
          onClick={() => onFavorite(place.id)}
          aria-label={
            isFavorite ? labels.removeFavorite : labels.addFavorite
          }
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110 ${isFavorite ? "text-red-500" : "text-[#0B2545] hover:text-red-500"
            }`}
        >
          <Icon
            name="heart"
            className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`}
          />
        </button>

        <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-[#0B2545]/90 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
          <Icon name="star" className="h-3.5 w-3.5 fill-[#F5A623] text-[#F5A623]" />
          {meta.rating}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#E8EDF5] px-2.5 py-1 text-[11px] font-bold text-[#0B2545]">
            {category}
          </span>

          <span className={`inline-flex items-center gap-1 text-xs ${isDark ? "text-white/55" : "text-[#888]"
            }`}>
            <Icon name="location" className="h-3.5 w-3.5" />
            {governorate}
          </span>
        </div>

        <h2 className={`mb-2 text-lg font-extrabold ${isDark ? "text-white" : "text-[#1A1A1A]"
          }`}>
          {name}
        </h2>

        {description && (
          <p className={`mb-4 line-clamp-2 text-sm leading-6 ${isDark ? "text-white/60" : "text-[#666]"
            }`}>
            {description}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#EEE9E2] pt-4">
          <div>
            <p className={`mb-1 text-[11px] ${isDark ? "text-white/45" : "text-[#888]"
              }`}>
              {labels.entryPrice}
            </p>
            <p className={`text-base font-extrabold ${isDark ? "text-[#F5A623]" : "text-[#0B2545]"
              }`}>
              EGP {meta.price}
            </p>
          </div>

          <p className={`text-xs ${isDark ? "text-white/50" : "text-[#888]"
            }`}>
            {meta.reviewsCount} {labels.reviews}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(place.id)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-3 py-3 text-xs font-bold text-white transition hover:bg-[#13315C] sm:text-sm"
          >
            {labels.viewDetails}
            <Icon name="arrow" className="h-4 w-4" />
          </button>

          <a
            href={
              place.mapUrl ||
              `https://www.google.com/maps?q=${place.latitude},${place.longitude}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition sm:text-sm ${isDark
                ? "border-white/20 text-white hover:bg-white/10"
                : "border-[#D9DEE6] text-[#0B2545] hover:bg-[#E8EDF5]"
              }`}
          >
            <Icon name="map" className="h-4 w-4" />
            {labels.viewMap}
          </a>
        </div>

        {place.imagePageUrl && (
          <a
            href={place.imagePageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-3 text-center text-[10px] underline ${isDark ? "text-white/40" : "text-[#999]"
              }`}
          >
            {isArabic ? "مصدر الصورة" : "Image source"}
          </a>
        )}
      </div>
    </article>
  );
};

/* ========================================
   Empty State
======================================== */

const EmptyState = ({ onClear, language, dark }) => {
  const isArabic = language === "ar";

  return (
    <div className={`rounded-2xl border border-dashed px-6 py-16 text-center ${dark ? "border-white/20 bg-[#172B40]" : "border-[#D9DEE6] bg-white"
      }`}>
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8EDF5] text-[#0B2545]">
        <Icon name="search" className="h-8 w-8" />
      </div>

      <h2 className={`mb-3 text-xl font-extrabold ${dark ? "text-white" : "text-[#1A1A1A]"
        }`}>
        {isArabic ? "مفيش أماكن مطابقة" : "No destinations found"}
      </h2>

      <p className={`mx-auto max-w-md text-sm leading-6 ${dark ? "text-white/55" : "text-[#777]"
        }`}>
        {isArabic
          ? "جربي تغيّري البحث أو الفلاتر علشان تلاقي أماكن تانية."
          : "Try changing your search or filters to discover other places."}
      </p>

      <button
        type="button"
        onClick={onClear}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B2545] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#13315C]"
      >
        <Icon name="reset" className="h-4 w-4" />
        {isArabic ? "إعادة ضبط الفلاتر" : "Reset Filters"}
      </button>
    </div>
  );
};

/* ========================================
   Places Page
======================================== */

const PlacesPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { language, theme } = usePreferences();
  const [searchParams, setSearchParams] = useSearchParams();

  const isArabic = language === "ar";
  const isDark = theme === "dark";

  const initialGovernorate = searchParams.get("governorate") || "all";

  /* ---------- Filters ---------- */

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [governorate, setGovernorate] = useState(initialGovernorate);
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [priceRange, setPriceRange] = useState("all");
  const [minRating, setMinRating] = useState("all");
  const [sort, setSort] = useState("popular");
  const [view, setView] = useState("grid");
  const [page, setPage] = useState(1);

  const [showFilters, setShowFilters] = useState(false);
  const [showAllGovernorates, setShowAllGovernorates] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);

  const resultsRef = useRef(null);
  const cardsContainerRef = useRef(null);
  const firstRender = useRef(true);

  /* ---------- Search Debounce ---------- */

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  /* ---------- URL Sync ---------- */

  useEffect(() => {
    const params = new URLSearchParams();

    if (governorate !== "all") params.set("governorate", governorate);
    if (category !== "all") params.set("category", category);
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());

    setSearchParams(params, { replace: true });
  }, [governorate, category, debouncedSearch, setSearchParams]);

  /* ---------- Reset Pagination on Filter Change ---------- */

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, governorate, category, priceRange, minRating, sort]);

  /* ---------- Favorites ---------- */

  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      setFavorites(getFavorites(user.id));
    } else {
      setFavorites([]);
    }
  }, [user?.id, isAuthenticated]);

  const handleFavorite = (placeId) => {
    if (!isAuthenticated || !user?.id) {
      navigate("/signup", {
        state: { favoritePlaceId: placeId },
      });
      return;
    }

    const updatedFavorites = favorites.includes(placeId)
      ? removeFavorite(user.id, placeId)
      : addFavorite(user.id, placeId);

    setFavorites(updatedFavorites);
  };

  /* ---------- Valid Places ---------- */

  const validPlaces = useMemo(
    () =>
      placesData.filter(
        (place) =>
          place.id &&
          place.imageUrl &&
          Number.isFinite(place.latitude) &&
          Number.isFinite(place.longitude) &&
          (place.nameAr || place.nameEn)
      ),
    []
  );

  /* ---------- Governorates & Categories ---------- */

  const governorates = useMemo(() => {
    const unique = new Map();

    validPlaces.forEach((place) => {
      if (!place.governorate) return;

      const key = normalizeGovernorate(place.governorate);

      if (!unique.has(key)) {
        unique.set(key, place.governorate);
      }
    });

    return [...unique.values()].sort((a, b) =>
      getGovernorateLabel(a, language).localeCompare(
        getGovernorateLabel(b, language),
        isArabic ? "ar" : "en"
      )
    );
  }, [validPlaces, language, isArabic]);

  const categories = useMemo(
    () =>
      [...new Set(validPlaces.map((place) => place.category).filter(Boolean))]
        .sort((a, b) =>
          getCategoryName(a, language).localeCompare(
            getCategoryName(b, language)
          )
        ),
    [validPlaces, language]
  );

  /* ---------- Base Filtering ---------- */

  const baseFilteredPlaces = useMemo(() => {
    const searchText = debouncedSearch.trim().toLowerCase();

    return validPlaces.filter((place) => {
      const meta = getDestinationMeta(place.id);

      const searchableFields = [
        place.nameAr,
        place.nameEn,
        place.descriptionAr,
        place.descriptionEn,
        place.city,
        place.district,
      ];

      const matchesSearch =
        !searchText ||
        searchableFields.some((value) =>
          value?.toLowerCase().includes(searchText)
        );

      const matchesCategory =
        category === "all" || place.category === category;

      const matchesPrice = (() => {
        if (priceRange === "all") return true;

        const selectedRange = getPriceRange(priceRange);

        return (
          meta.price >= selectedRange.min &&
          meta.price <= selectedRange.max
        );
      })();

      const matchesRating =
        minRating === "all" || meta.rating >= Number(minRating);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesRating
      );
    });
  }, [validPlaces, debouncedSearch, category, priceRange, minRating]);

  /* ---------- Governorate Counts ---------- */

  const governorateCounts = useMemo(() => {
    const counts = {};

    baseFilteredPlaces.forEach((place) => {
      const key = normalizeGovernorate(place.governorate);
      counts[key] = (counts[key] || 0) + 1;
    });

    return counts;
  }, [baseFilteredPlaces]);

  /* ---------- Category Counts ---------- */

  const categoryCounts = useMemo(() => {
    const counts = {};

    validPlaces.forEach((place) => {
      const matchesSearch =
        !debouncedSearch.trim() ||
        [
          place.nameAr,
          place.nameEn,
          place.descriptionAr,
          place.descriptionEn,
          place.city,
          place.district,
        ].some((value) =>
          value?.toLowerCase().includes(debouncedSearch.trim().toLowerCase())
        );

      const matchesGovernorate =
        governorate === "all" ||
        normalizeGovernorate(place.governorate) ===
        normalizeGovernorate(governorate);

      const matchesPrice = (() => {
        if (priceRange === "all") return true;
        const selectedRange = getPriceRange(priceRange);
        const price = getDestinationMeta(place.id).price;

        return price >= selectedRange.min && price <= selectedRange.max;
      })();

      const matchesRating =
        minRating === "all" ||
        getDestinationMeta(place.id).rating >= Number(minRating);

      if (
        matchesSearch &&
        matchesGovernorate &&
        matchesPrice &&
        matchesRating
      ) {
        counts[place.category] = (counts[place.category] || 0) + 1;
      }
    });

    return counts;
  }, [
    validPlaces,
    debouncedSearch,
    governorate,
    priceRange,
    minRating,
  ]);

  /* ---------- Final Filtering & Sorting ---------- */

  const filteredPlaces = useMemo(() => {
    const result = baseFilteredPlaces.filter((place) => {
      return (
        governorate === "all" ||
        normalizeGovernorate(place.governorate) ===
        normalizeGovernorate(governorate)
      );
    });

    return [...result].sort((a, b) => {
      const metaA = getDestinationMeta(a.id);
      const metaB = getDestinationMeta(b.id);

      switch (sort) {
        case "rating":
          return metaB.rating - metaA.rating;

        case "price-low":
          return metaA.price - metaB.price;

        case "price-high":
          return metaB.price - metaA.price;

        case "popular":
        default:
          return metaB.reviewsCount - metaA.reviewsCount;
      }
    });
  }, [baseFilteredPlaces, governorate, sort]);

  /* ---------- Pagination ---------- */

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPlaces.length / ITEMS_PER_PAGE)
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedPlaces = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;

    return filteredPlaces.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredPlaces, currentPage]);

  const firstResult =
    filteredPlaces.length === 0
      ? 0
      : (currentPage - 1) * ITEMS_PER_PAGE + 1;

  const lastResult = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredPlaces.length
  );

  /* ---------- Scroll to Results ---------- */

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    resultsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [governorate, category, priceRange, minRating, sort, currentPage]);

  /* ---------- Card Animation ---------- */

  useEffect(() => {
    const cards =
      cardsContainerRef.current?.querySelectorAll("[data-place-card]");

    if (!cards?.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("opacity-0", "translate-y-4");
            entry.target.classList.add("opacity-100", "translate-y-0");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );

    cards.forEach((card) => {
      card.classList.add("opacity-0", "translate-y-4");
      observer.observe(card);
    });

    return () => observer.disconnect();
  }, [paginatedPlaces, view]);

  /* ---------- Filter Actions ---------- */

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setGovernorate("all");
    setCategory("all");
    setPriceRange("all");
    setMinRating("all");
    setSort("popular");
    setPage(1);
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    governorate !== "all" ||
    category !== "all" ||
    priceRange !== "all" ||
    minRating !== "all";

  const visibleGovernorates = showAllGovernorates
    ? governorates
    : governorates.slice(0, 4);

  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, 5);

  /* ---------- Labels ---------- */

  const labels = isArabic
    ? {
      heroTitle: "اكتشف أماكن مصر",
      heroSubtitle: "اكتشف جمال مصر من معالمها التاريخية إلى أجمل وجهاتها",
      search: "ابحث عن مكان...",
      governorate: "المحافظة",
      category: "التصنيف",
      budget: "الميزانية",
      searchButton: "بحث",
      filters: "تصفية النتائج",
      allGovernorates: "كل المحافظات",
      allCategories: "كل التصنيفات",
      price: "السعر",
      rating: "التقييم",
      reset: "إعادة ضبط الفلاتر",
      showMore: "عرض المزيد",
      showLess: "عرض أقل",
      showing: "عرض",
      of: "من",
      places: "مكان",
      sort: "ترتيب حسب",
      grid: "شبكة",
      list: "قائمة",
      noResults: "لا توجد نتائج",
      tripTitle: "رحلتك القادمة تبدأ من هنا",
      tripSubtitle: "خطط لرحلتك القادمة واكتشف أماكن جديدة في مصر.",
      plan: "ابدأ التخطيط",
      results: "النتائج",
    }
    : {
      heroTitle: "Explore Places",
      heroSubtitle: "Discover the beauty of Egypt, from ancient landmarks to hidden gems.",
      search: "Search for a place...",
      governorate: "Governorate",
      category: "Category",
      budget: "Budget",
      searchButton: "Search",
      filters: "Filter Results",
      allGovernorates: "All Governorates",
      allCategories: "All Categories",
      price: "Price Range",
      rating: "Rating",
      reset: "Reset Filters",
      showMore: "Show More",
      showLess: "Show Less",
      showing: "Showing",
      of: "of",
      places: "places",
      sort: "Sort by",
      grid: "Grid",
      list: "List",
      noResults: "No results",
      tripTitle: "Your Next Journey Starts Here",
      tripSubtitle: "Start planning your next trip and discover more of Egypt.",
      plan: "Start Planning",
      results: "Results",
    };

  /* ---------- Hero Image ---------- */

  const heroImage =
    placesData.find(
      (place) =>
        place.nameEn?.toLowerCase().includes("pyramid") ||
        place.nameAr?.includes("الأهرامات")
    )?.imageUrl || placesData[0]?.imageUrl;

  /* ========================================
     Render
  ======================================== */

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className={`min-h-screen pb-16 ${isDark ? "bg-[#101D2B] text-white" : "bg-[#FAF8F5] text-[#1A1A1A]"
        }`}
    >
      {/* Hero */}

      <section
        className="relative isolate flex min-h-[260px] items-center bg-[#0B2545] bg-cover bg-center sm:min-h-[290px]"
        style={{
          backgroundImage: `
            linear-gradient(90deg, rgba(11,37,69,0.92) 0%, rgba(11,37,69,0.72) 55%, rgba(11,37,69,0.35) 100%),
            url('${heroImage || ""}')
          `,
        }}
      >
        <div className="mx-auto w-full max-w-[1500px] px-5 py-14 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-bold tracking-[0.18em] text-[#F5A623]">
              WASLA · EGYPT
            </p>

            <h1 className="mb-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              {labels.heroTitle}
            </h1>

            <p className="max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              {labels.heroSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Top Search Bar */}

      <div className="relative z-20 mx-auto -mt-7 max-w-[1400px] px-4 sm:px-8">
        <div className={`grid gap-3 rounded-2xl p-4 shadow-xl sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.5fr)_1fr_1fr_1fr_auto] lg:items-center ${isDark ? "bg-[#172B40]" : "bg-white"
          }`}>
          <div className="relative">
            <Icon
              name="search"
              className={`absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 ${isDark ? "text-white/50" : "text-[#999]"
                }`}
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={labels.search}
              className={`w-full rounded-xl border py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#0B2545] focus:ring-2 focus:ring-[#0B2545]/10 ${isDark
                  ? "border-white/10 bg-[#101D2B] text-white placeholder:text-white/40"
                  : "border-[#EEE9E2] bg-[#FAF8F5] text-[#333]"
                }`}
            />
          </div>

          <SelectField
            value={governorate}
            onChange={setGovernorate}
            placeholder={labels.allGovernorates}
            options={governorates.map((item) => ({
              value: item,
              label: getGovernorateLabel(item, language),
            }))}
          />

          <SelectField
            value={category}
            onChange={setCategory}
            placeholder={labels.allCategories}
            options={categories.map((item) => ({
              value: item,
              label: getCategoryName(item, language),
            }))}
          />

          <SelectField
            value={priceRange}
            onChange={setPriceRange}
            placeholder={labels.price}
            options={PRICE_RANGES.slice(1).map((item) => ({
              value: item.value,
              label: isArabic ? item.labelAr : item.labelEn,
            }))}
          />

          <button
            type="button"
            onClick={() => {
              setPage(1);
              resultsRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#13315C]"
          >
            <Icon name="search" className="h-4 w-4" />
            {labels.searchButton}
          </button>
        </div>
      </div>

      {/* Main Content */}

      <div className="mx-auto mt-9 max-w-[1500px] px-4 sm:px-8 lg:px-10">
        {/* Mobile Filter Button */}

        <button
          type="button"
          onClick={() => setShowFilters(true)}
          className="mb-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9DEE6] bg-white px-4 py-3 text-sm font-bold text-[#0B2545] shadow-sm lg:hidden"
        >
          <Icon name="category" className="h-4 w-4" />
          {labels.filters}
        </button>

        <div className="grid items-start gap-7 lg:grid-cols-[240px_minmax(0,1fr)]">
          {/* Desktop Sidebar */}

          <aside className={`hidden rounded-2xl border p-5 shadow-sm lg:sticky lg:top-24 lg:block ${isDark
              ? "border-white/10 bg-[#172B40]"
              : "border-[#EEE9E2] bg-white"
            }`}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className={`text-base font-extrabold ${isDark ? "text-white" : "text-[#0B2545]"
                }`}>
                {labels.filters}
              </h2>

              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-[#0B2545] underline decoration-[#F5A623] underline-offset-4 hover:text-[#F5A623]"
              >
                {labels.reset}
              </button>
            </div>

            {/* Governorates */}

            <FilterSection title={labels.governorate}>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setGovernorate("all")}
                  className="flex w-full items-center justify-between gap-2 text-left text-sm"
                >
                  <span className="flex items-center gap-2">
                    <span className={`h-4 w-4 rounded-full border ${governorate === "all"
                        ? "border-[#0B2545] bg-[#0B2545] shadow-[inset_0_0_0_3px_white]"
                        : "border-[#B8C0CA]"
                      }`} />
                    <span className={isDark ? "text-white/75" : "text-[#555]"}>
                      {labels.allGovernorates}
                    </span>
                  </span>
                  <span className="text-xs text-[#999]">{validPlaces.length}</span>
                </button>

                {visibleGovernorates.map((item) => {
                  const active =
                    normalizeGovernorate(governorate) ===
                    normalizeGovernorate(item);

                  const count =
                    governorateCounts[normalizeGovernorate(item)] || 0;

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setGovernorate(item)}
                      className="flex w-full items-center justify-between gap-2 text-left text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className={`h-4 w-4 shrink-0 rounded-full border ${active
                            ? "border-[#0B2545] bg-[#0B2545] shadow-[inset_0_0_0_3px_white]"
                            : "border-[#B8C0CA]"
                          }`} />
                        <span className={`truncate ${isDark ? "text-white/75" : "text-[#555]"
                          }`}>
                          {getGovernorateLabel(item, language)}
                        </span>
                      </span>
                      <span className="text-xs text-[#999]">{count}</span>
                    </button>
                  );
                })}
              </div>

              {governorates.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowAllGovernorates((value) => !value)}
                  className="mt-3 text-xs font-bold text-[#0B2545] underline decoration-[#F5A623] underline-offset-4"
                >
                  {showAllGovernorates ? labels.showLess : labels.showMore}
                </button>
              )}
            </FilterSection>

            {/* Categories */}

            <FilterSection title={labels.category}>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setCategory("all")}
                  className="flex w-full items-center justify-between text-sm"
                >
                  <span className={isDark ? "text-white/75" : "text-[#555]"}>
                    {labels.allCategories}
                  </span>
                  <span className="text-xs text-[#999]">{validPlaces.length}</span>
                </button>

                {visibleCategories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className="flex w-full items-center justify-between gap-2 text-sm"
                  >
                    <span className={`min-w-0 truncate ${category === item
                        ? "font-extrabold text-[#0B2545]"
                        : isDark
                          ? "text-white/75"
                          : "text-[#555]"
                      }`}>
                      {getCategoryName(item, language)}
                    </span>
                    <span className="text-xs text-[#999]">
                      {categoryCounts[item] || 0}
                    </span>
                  </button>
                ))}
              </div>

              {categories.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAllCategories((value) => !value)}
                  className="mt-3 text-xs font-bold text-[#0B2545] underline decoration-[#F5A623] underline-offset-4"
                >
                  {showAllCategories ? labels.showLess : labels.showMore}
                </button>
              )}
            </FilterSection>

            {/* Price */}

            <FilterSection title={labels.price}>
              <div className="space-y-2.5">
                {PRICE_RANGES.slice(1).map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setPriceRange(
                      priceRange === item.value ? "all" : item.value
                    )}
                    className="flex w-full items-center gap-2 text-sm"
                  >
                    <span className={`flex h-4 w-4 items-center justify-center rounded border ${priceRange === item.value
                        ? "border-[#0B2545] bg-[#0B2545] text-white"
                        : "border-[#B8C0CA]"
                      }`}>
                      {priceRange === item.value && (
                        <Icon name="check" className="h-3 w-3" />
                      )}
                    </span>
                    <span className={isDark ? "text-white/75" : "text-[#555]"}>
                      {isArabic ? item.labelAr : item.labelEn}
                    </span>
                  </button>
                ))}
              </div>
            </FilterSection>

            {/* Rating */}

            <FilterSection title={labels.rating}>
              <div className="space-y-2.5">
                {RATING_OPTIONS.slice(1).map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setMinRating(
                      minRating === item.value ? "all" : item.value
                    )}
                    className="flex w-full items-center gap-2 text-sm"
                  >
                    <span className={`h-4 w-4 rounded-full border ${minRating === item.value
                        ? "border-[#0B2545] bg-[#0B2545] shadow-[inset_0_0_0_3px_white]"
                        : "border-[#B8C0CA]"
                      }`} />
                    <span className="flex items-center gap-1 text-[#F5A623]">
                      <Icon name="star" className="h-3.5 w-3.5 fill-current" />
                      <span className={isDark ? "text-white/75" : "text-[#555]"}>
                        {isArabic ? item.labelAr : item.labelEn}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </FilterSection>

            <button
              type="button"
              onClick={clearFilters}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9DEE6] px-4 py-3 text-sm font-bold text-[#0B2545] transition hover:bg-[#E8EDF5]"
            >
              <Icon name="reset" className="h-4 w-4" />
              {labels.reset}
            </button>
          </aside>

          {/* Mobile Filter Drawer */}

          {showFilters && (
            <div className="fixed inset-0 z-[100] lg:hidden">
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setShowFilters(false)}
                className="absolute inset-0 bg-black/50"
              />

              <aside className={`absolute bottom-0 top-0 w-[min(88%,360px)] overflow-y-auto p-5 shadow-2xl ${isArabic ? "right-0" : "left-0"
                } ${isDark ? "bg-[#172B40]" : "bg-white"
                }`}>
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-lg font-extrabold">
                    {labels.filters}
                  </h2>

                  <button
                    type="button"
                    onClick={() => setShowFilters(false)}
                    className="rounded-full p-2 hover:bg-[#E8EDF5]"
                  >
                    <Icon name="close" />
                  </button>
                </div>

                <FilterSection title={labels.governorate}>
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => setGovernorate("all")}
                      className="flex w-full justify-between text-sm"
                    >
                      {labels.allGovernorates}
                      <span>{validPlaces.length}</span>
                    </button>

                    {governorates.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setGovernorate(item)}
                        className="flex w-full justify-between text-sm"
                      >
                        {getGovernorateLabel(item, language)}
                        <span className="text-[#999]">
                          {governorateCounts[normalizeGovernorate(item)] || 0}
                        </span>
                      </button>
                    ))}
                  </div>
                </FilterSection>

                <FilterSection title={labels.category}>
                  <div className="space-y-3">
                    {categories.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCategory(item)}
                        className="flex w-full justify-between text-sm"
                      >
                        {getCategoryName(item, language)}
                        <span className="text-[#999]">
                          {categoryCounts[item] || 0}
                        </span>
                      </button>
                    ))}
                  </div>
                </FilterSection>

                <FilterSection title={labels.price}>
                  <div className="space-y-3">
                    {PRICE_RANGES.slice(1).map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setPriceRange(
                          priceRange === item.value ? "all" : item.value
                        )}
                        className="flex w-full justify-between text-sm"
                      >
                        {isArabic ? item.labelAr : item.labelEn}
                        {priceRange === item.value && (
                          <Icon name="check" className="h-4 w-4 text-[#0B2545]" />
                        )}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                <FilterSection title={labels.rating}>
                  <div className="space-y-3">
                    {RATING_OPTIONS.slice(1).map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setMinRating(
                          minRating === item.value ? "all" : item.value
                        )}
                        className="flex w-full justify-between text-sm"
                      >
                        {isArabic ? item.labelAr : item.labelEn}
                        {minRating === item.value && (
                          <Icon name="check" className="h-4 w-4 text-[#0B2545]" />
                        )}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="rounded-xl border border-[#D9DEE6] px-3 py-3 text-sm font-bold text-[#0B2545]"
                  >
                    {labels.reset}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowFilters(false)}
                    className="rounded-xl bg-[#0B2545] px-3 py-3 text-sm font-bold text-white"
                  >
                    {isArabic ? "عرض النتائج" : "Show Results"}
                  </button>
                </div>
              </aside>
            </div>
          )}

          {/* Results Section */}

          <section
            ref={resultsRef}
            className="min-w-0 scroll-mt-28"
            id="places-results"
          >
            {/* Results Header */}

            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className={`mb-1 text-xl font-extrabold ${isDark ? "text-white" : "text-[#1A1A1A]"
                  }`}>
                  {labels.results}
                </h2>

                <p className={`text-sm ${isDark ? "text-white/55" : "text-[#888]"
                  }`}>
                  {labels.showing}{" "}
                  <strong className={isDark ? "text-white" : "text-[#0B2545]"}>
                    {firstResult}–{lastResult}
                  </strong>{" "}
                  {labels.of} {filteredPlaces.length} {labels.places}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-xs font-semibold ${isDark ? "text-white/55" : "text-[#888]"
                  }`}>
                  {labels.sort}
                </span>

                <div className="w-[190px]">
                  <SelectField
                    value={sort}
                    onChange={setSort}
                    options={SORT_OPTIONS.map((item) => ({
                      value: item.value,
                      label: isArabic ? item.labelAr : item.labelEn,
                    }))}
                  />
                </div>

                <div className={`flex rounded-xl border p-1 ${isDark
                    ? "border-white/10 bg-[#172B40]"
                    : "border-[#EEE9E2] bg-white"
                  }`}>
                  <button
                    type="button"
                    onClick={() => setView("grid")}
                    aria-label={labels.grid}
                    className={`rounded-lg p-2 ${view === "grid"
                        ? "bg-[#0B2545] text-white"
                        : "text-[#888] hover:text-[#0B2545]"
                      }`}
                  >
                    <Icon name="grid" className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("list")}
                    aria-label={labels.list}
                    className={`rounded-lg p-2 ${view === "list"
                        ? "bg-[#0B2545] text-white"
                        : "text-[#888] hover:text-[#0B2545]"
                      }`}
                  >
                    <Icon name="list" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filters */}

            {hasActiveFilters && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {governorate !== "all" && (
                  <button
                    type="button"
                    onClick={() => setGovernorate("all")}
                    className="rounded-full bg-[#E8EDF5] px-3 py-1.5 text-xs font-bold text-[#0B2545]"
                  >
                    {getGovernorateLabel(governorate, language)} ×
                  </button>
                )}

                {category !== "all" && (
                  <button
                    type="button"
                    onClick={() => setCategory("all")}
                    className="rounded-full bg-[#E8EDF5] px-3 py-1.5 text-xs font-bold text-[#0B2545]"
                  >
                    {getCategoryName(category, language)} ×
                  </button>
                )}

                {priceRange !== "all" && (
                  <button
                    type="button"
                    onClick={() => setPriceRange("all")}
                    className="rounded-full bg-[#E8EDF5] px-3 py-1.5 text-xs font-bold text-[#0B2545]"
                  >
                    {getPriceRange(priceRange)[isArabic ? "labelAr" : "labelEn"]} ×
                  </button>
                )}

                {minRating !== "all" && (
                  <button
                    type="button"
                    onClick={() => setMinRating("all")}
                    className="rounded-full bg-[#E8EDF5] px-3 py-1.5 text-xs font-bold text-[#0B2545]"
                  >
                    {minRating}+ ★
                  </button>
                )}

                {search.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="rounded-full bg-[#E8EDF5] px-3 py-1.5 text-xs font-bold text-[#0B2545]"
                  >
                    {search} ×
                  </button>
                )}

                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-bold text-[#0B2545] underline decoration-[#F5A623] underline-offset-4"
                >
                  {labels.reset}
                </button>
              </div>
            )}

            {/* Cards */}

            {paginatedPlaces.length > 0 ? (
              <div
                ref={cardsContainerRef}
                className={
                  view === "grid"
                    ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
                    : "flex flex-col gap-5"
                }
              >
                {paginatedPlaces.map((place) => (
                  <DestinationCard
                    key={place.id}
                    place={place}
                    meta={getDestinationMeta(place.id)}
                    isFavorite={favorites.includes(place.id)}
                    onFavorite={handleFavorite}
                    onViewDetails={(placeId) =>
                      navigate(`/places/${placeId}`)
                    }
                    language={language}
                    view={view}
                    theme={theme}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                onClear={clearFilters}
                language={language}
                dark={isDark}
              />
            )}

            {/* Pagination */}

            {filteredPlaces.length > ITEMS_PER_PAGE && (
              <div className="mt-9 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  className="rounded-xl border border-[#D9DEE6] bg-white px-4 py-2.5 text-sm font-bold text-[#0B2545] transition hover:bg-[#E8EDF5] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isArabic ? "السابق" : "Previous"}
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1)
                  .filter((number) =>
                    number === 1 ||
                    number === totalPages ||
                    Math.abs(number - currentPage) <= 1
                  )
                  .map((number, index, array) => (
                    <span key={number} className="contents">
                      {index > 0 && number - array[index - 1] > 1 && (
                        <span className="px-1 text-[#888]">...</span>
                      )}

                      <button
                        type="button"
                        onClick={() => setPage(number)}
                        className={`h-10 min-w-10 rounded-xl px-3 text-sm font-bold transition ${currentPage === number
                            ? "bg-[#0B2545] text-white"
                            : "border border-[#D9DEE6] bg-white text-[#0B2545] hover:bg-[#E8EDF5]"
                          }`}
                      >
                        {number}
                      </button>
                    </span>
                  ))}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setPage((value) => Math.min(totalPages, value + 1))
                  }
                  className="rounded-xl border border-[#D9DEE6] bg-white px-4 py-2.5 text-sm font-bold text-[#0B2545] transition hover:bg-[#E8EDF5] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isArabic ? "التالي" : "Next"}
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Trip Banner */}

        <section className="mt-14 overflow-hidden rounded-3xl bg-[#E8EDF5] px-6 py-9 sm:px-10 sm:py-11">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <p className="mb-2 text-xs font-extrabold tracking-[0.15em] text-[#B47B1D]">
                WASLA TRAVEL
              </p>

              <h2 className="mb-3 text-2xl font-extrabold text-[#0B2545] sm:text-3xl">
                {labels.tripTitle}
              </h2>

              <p className="text-sm leading-7 text-[#526579]">
                {labels.tripSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/trips")}
              className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-[#0B2545] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#13315C]"
            >
              {labels.plan}
              <Icon name="arrow" className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Disclaimer */}

        <p className={`mt-8 border-t pt-5 text-xs leading-6 ${isDark
            ? "border-white/10 text-white/40"
            : "border-[#EEE9E2] text-[#999]"
          }`}>
          {isArabic
            ? "بيانات الأماكن من قاعدة بيانات WASLA. الأسعار والتقييمات بيانات تجريبية للعرض فقط، ويجب مراجعة مصادر الصور وتراخيصها قبل النشر."
            : "Destination information is provided by the WASLA local dataset. Prices and ratings are mock data for demonstration purposes. Image credits and licenses should be checked before publication."}
        </p>
      </div>
    </main>
  );
};

export default PlacesPage;
