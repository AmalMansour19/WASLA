import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import placesData from "../../../data/places-with-images.json";

import { getDestinationMeta } from "../data/mockDestinationMeta.js";
import { getCategoryLabel } from "../utils/categoryTranslations.js";
import { getFavorites, addFavorite, removeFavorite } from "../services/favoritesService.js";

import { getPlaceImage } from "../../../services/imageService.js";

import { useAuth } from "../../../app/contexts/AuthContext.jsx";
import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";

/* ========================================
   Translations
======================================== */

const translations = {
    en: {
        heroSlides: [
            {
                title: "Discover Egypt",
                desc: "From ancient wonders to hidden gems, discover Egypt through experiences worth remembering.",
            },
            {
                title: "Live the History",
                desc: "Walk through ancient civilizations and uncover stories hidden in every corner.",
            },
            {
                title: "Find Your Escape",
                desc: "From peaceful shores to vibrant cities, find the perfect destination for you.",
            },
            {
                title: "Create Memories",
                desc: "Make every journey special with places, experiences and moments worth remembering.",
            },
        ],
        explore: "Explore Destinations",
        filters: "Filters",
        filtersSearch: "Filters & Search",
        clearAll: "Clear All",
        searchDestination: "Search Destination",
        searchPlaceholder: "Search for places...",
        governorate: "Governorate",
        allGovernorates: "All Governorates",
        selectGovernorate: "Select Governorate",
        category: "Category",
        allCategories: "All Categories",
        selectCategory: "Select Category",
        priceRange: "Price Range",
        allPrices: "All Price Ranges",
        selectPrice: "Select Price Range",
        rating: "Rating",
        allRatings: "All Ratings",
        selectRating: "Select Rating",
        resetFilters: "Reset Filters",
        showResults: "Show Results",
        showing: "Showing",
        destinations: "destinations",
        clearActive: "Clear active filters",
        noResults: "No destinations found",
        noResultsDesc:
            "We couldn't find destinations matching your search. Try changing your filters or search for another place.",
        clearFilters: "Clear All Filters",
        entryPrice: "Entry Price",
        reviews: "Reviews",
        reviewWord: "reviews",
        viewDetails: "View Details",
        viewMap: "View Map",
        destination: "Destination",
        addFavorite: "Add to favorites",
        removeFavorite: "Remove from favorites",
        imageSource: "Image source",
        disclaimer:
            "Destination information is provided by the WASLA local dataset. Prices and ratings are mock data for demonstration purposes. Image credits and licenses should be checked before publication.",
        stars: "Stars",
    },

    ar: {
        heroSlides: [
            {
                title: "اكتشف مصر",
                desc: "من عجائب التاريخ إلى الأماكن المخفية، اكتشف مصر من خلال تجارب تستحق أن تتذكرها.",
            },
            {
                title: "عِش حكاية التاريخ",
                desc: "اكتشف الحضارات القديمة واستمتع بقصص مميزة في كل مكان.",
            },
            {
                title: "اكتشف مكانك",
                desc: "من الشواطئ الهادئة إلى المدن الحيوية، اكتشف وجهتك المثالية.",
            },
            {
                title: "اصنع ذكريات",
                desc: "اجعل كل رحلة تجربة مميزة مليئة بالأماكن واللحظات التي تستحق أن تتذكرها.",
            },
        ],
        explore: "استكشف الوجهات",
        filters: "الفلاتر",
        filtersSearch: "الفلاتر والبحث",
        clearAll: "مسح الكل",
        searchDestination: "ابحث عن وجهة",
        searchPlaceholder: "ابحث عن الأماكن...",
        governorate: "المحافظة",
        allGovernorates: "كل المحافظات",
        selectGovernorate: "اختر المحافظة",
        category: "التصنيف",
        allCategories: "كل التصنيفات",
        selectCategory: "اختر التصنيف",
        priceRange: "السعر",
        allPrices: "كل الأسعار",
        selectPrice: "اختر السعر",
        rating: "التقييم",
        allRatings: "كل التقييمات",
        selectRating: "اختر التقييم",
        resetFilters: "إعادة ضبط الفلاتر",
        showResults: "عرض النتائج",
        showing: "عرض",
        destinations: "وجهة",
        clearActive: "مسح الفلاتر الحالية",
        noResults: "لم يتم العثور على وجهات",
        noResultsDesc:
            "لم نجد وجهات تناسب بحثك. جربي تغيير الفلاتر أو البحث عن مكان آخر.",
        clearFilters: "مسح كل الفلاتر",
        entryPrice: "سعر الدخول",
        reviews: "المراجعات",
        reviewWord: "مراجعة",
        viewDetails: "عرض التفاصيل",
        viewMap: "عرض على الخريطة",
        destination: "وجهة",
        addFavorite: "إضافة للمفضلة",
        removeFavorite: "إزالة من المفضلة",
        imageSource: "مصدر الصورة",
        disclaimer:
            "بيانات الوجهات مأخوذة من قاعدة بيانات WASLA المحلية. الأسعار والتقييمات بيانات تجريبية. يجب مراجعة حقوق الصور ومصادرها قبل النشر.",
        stars: "نجوم",
    },
};

/* ========================================
   Constants
======================================== */

const PRICE_VALUES = [
    "100", "150", "200", "250", "300", "400", "500", "650",
];

const PRICE_RANGES = [
    "100-150",
    "150-200",
    "200-300",
    "300-400",
    "400-500",
    "500-650",
];

const RATINGS = [
    "3", "3.5", "4", "4.1", "4.2", "4.3",
    "4.4", "4.5", "4.6", "4.7", "4.8", "4.9", "5",
];

const INPUT_CLASS =
    "w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface-alt)] px-4 py-3 text-sm text-[var(--wasla-text)] outline-none transition-all duration-200 focus:border-[var(--wasla-accent)] focus:bg-[var(--wasla-surface)] focus:ring-4 focus:ring-[var(--wasla-accent)]/10";

const LABEL_CLASS =
    "mb-2 flex items-center gap-2.5 text-sm font-bold text-[var(--wasla-text)]";

/* ========================================
   Governorate Translation
======================================== */

const governorateTranslations = {
    القاهرة: "Cairo",
    الجيزة: "Giza",
    الإسكندرية: "Alexandria",
    الاسكندرية: "Alexandria",
    الأقصر: "Luxor",
    اسوان: "Aswan",
    أسوان: "Aswan",
    البحرالأحمر: "Red Sea",
    "البحر الأحمر": "Red Sea",
    شرم_الشيخ: "Sharm El Sheikh",
    سيناء: "Sinai",
    المنيا: "Minya",
    الفيوم: "Fayoum",
    بورسعيد: "Port Said",
    السويس: "Suez",
    سوهاج: "Sohag",
    قنا: "Qena",
    طنطا: "Tanta",
    دمياط: "Damietta",
};

const translateGovernorate = (value, language) => {
    if (!value) return "";

    if (language === "en") {
        return governorateTranslations[value] || value;
    }

    const found = Object.entries(governorateTranslations).find(
        ([arabic, english]) => english === value || arabic === value
    );

    return found?.[0] || value;
};

const translateCategory = (value, language) =>
    getCategoryLabel(value, language);

/* ========================================
   Place Helpers
======================================== */

const getPlaceName = (place, language) =>
    language === "ar"
        ? place.nameAr || place.nameEn || ""
        : place.nameEn || place.nameAr || "";

const getPlaceDescription = (place, language) =>
    language === "ar"
        ? place.descriptionAr || place.descriptionEn || ""
        : place.descriptionEn || place.descriptionAr || "";

/* ========================================
   Icon Component
======================================== */

const Icon = ({ name, className = "h-5 w-5" }) => {
    const icons = {
        filter: (
            <>
                <path d="M4 6h16M7 12h10m-7 6h4" />
                <circle cx="4" cy="6" r="1" />
                <circle cx="17" cy="12" r="1" />
                <circle cx="10" cy="18" r="1" />
            </>
        ),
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
        compass: (
            <>
                <circle cx="12" cy="12" r="10" />
                <path d="m16.2 7.8-2.8 6.4-5.6 2 2-5.6 6.4-2.8Z" />
            </>
        ),
        "arrow-up-right": (
            <>
                <path d="M7 17 17 7" />
                <path d="M7 7h10v10" />
            </>
        ),
        arrow: (
            <>
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
            </>
        ),
        external: (
            <>
                <path d="M14 4h6v6m0-6-9 9" />
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            </>
        ),
        reset: (
            <>
                <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" />
                <path d="M3 3v5h5" />
            </>
        ),
        close: <path d="m18 6-12 12M6 6l12 12" />,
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
   Custom Select
======================================== */

const CustomSelect = ({ value, onChange, options, placeholder }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!dropdownRef.current?.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const selectedOption = options.find(
        (option) => option.value === value
    );

    return (
        <div ref={dropdownRef} className="relative w-full">
            <button
                type="button"
                onClick={() => setIsOpen((previous) => !previous)}
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                className={`flex w-full items-center justify-between rounded-xl border bg-[var(--wasla-surface)] px-4 py-3.5 text-sm outline-none transition-all duration-200 ${
                    isOpen
                        ? "border-[var(--wasla-accent)] shadow-[0_0_0_4px_var(--wasla-accent-soft)]"
                        : "border-[var(--wasla-border)] hover:border-[var(--wasla-border-strong)]"
                }`}
            >
                <span
                    className={`truncate font-semibold ${
                        value === "all"
                            ? "text-[var(--wasla-muted)]"
                            : "text-[var(--wasla-text)]"
                    }`}
                >
                    {selectedOption?.label || placeholder}
                </span>

                <svg
                    className={`ms-3 h-4 w-4 shrink-0 text-[var(--wasla-accent)] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </button>

            {isOpen && (
                <div className="absolute start-0 top-full z-[60] mt-2 w-full overflow-hidden rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-1.5 shadow-[var(--wasla-shadow-hover)]">
                    <div
                        role="listbox"
                        className="max-h-56 space-y-1 overflow-y-auto [scrollbar-width:thin]"
                    >
                        {options.map((option) => {
                            const isSelected = value === option.value;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => {
                                        onChange(option.value);
                                        setIsOpen(false);
                                    }}
                                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-start text-sm transition-all duration-150 ${
                                        isSelected
                                            ? "bg-[var(--wasla-primary)] font-bold text-white"
                                            : "text-[var(--wasla-text-secondary)] hover:bg-[var(--wasla-accent-soft)] hover:text-[var(--wasla-accent-dark)]"
                                    }`}
                                >
                                    <span>{option.label}</span>

                                    {isSelected && (
                                        <Icon
                                            name="check"
                                            className="h-4 w-4 shrink-0 text-[var(--wasla-accent-light)]"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

/* ========================================
   Filter Field
======================================== */

const FilterField = ({ icon, label, children, iconColor }) => (
    <div>
        <label className={LABEL_CLASS}>
            <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                    iconColor ||
                    "bg-[var(--wasla-accent-soft)] text-[var(--wasla-accent)]"
                }`}
            >
                <Icon
                    name={icon}
                    className={`h-4 w-4 ${
                        icon === "star" ? "fill-current" : ""
                    }`}
                />
            </span>

            {label}
        </label>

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
    t,
}) => {
    const name = getPlaceName(place, language);
    const description = getPlaceDescription(place, language);

    const governorateName = translateGovernorate(
        place.governorate,
        language
    );

    const categoryName = translateCategory(
        place.category,
        language
    );

    const imageSource = place.imageLicense || place.imageSource;

    return (
        <article
            data-place-card
            className="group flex h-full translate-y-5 flex-col overflow-hidden rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] opacity-0 shadow-[var(--wasla-shadow)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[var(--wasla-accent)] hover:shadow-[var(--wasla-shadow-hover)]"
        >
            <div className="relative h-56 overflow-hidden bg-[var(--wasla-surface-alt)]">
                <img
                    src={place.imageUrl}
                    alt={name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    onError={(event) => {
                        event.currentTarget.style.display = "none";
                    }}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#102B40]/65 via-transparent to-transparent" />

                <button
                    type="button"
                    onClick={() => onFavorite(place.id)}
                    aria-label={
                        isFavorite
                            ? t.removeFavorite
                            : t.addFavorite
                    }
                    className={`absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/95 shadow-lg backdrop-blur-sm transition duration-300 hover:scale-110 ${
                        isFavorite
                            ? "text-[var(--wasla-accent)]"
                            : "text-[var(--wasla-primary)] hover:text-[var(--wasla-accent)]"
                    }`}
                >
                    <Icon
                        name="heart"
                        className={`h-5 w-5 ${
                            isFavorite ? "fill-current" : ""
                        }`}
                    />
                </button>

                <span className="absolute start-4 top-4 rounded-full bg-[var(--wasla-accent)] px-3 py-1.5 text-[11px] font-bold text-white shadow-md">
                    {categoryName || t.destination}
                </span>

                <div className="absolute bottom-4 start-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#102B40]/75 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                    <Icon
                        name="location"
                        className="h-3.5 w-3.5 text-[var(--wasla-accent-light)]"
                    />
                    {governorateName}
                </div>

                <div className="absolute bottom-4 end-4 inline-flex items-center gap-1.5 rounded-full bg-[#102B40]/80 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                    <Icon
                        name="star"
                        className="h-3.5 w-3.5 fill-[#FFB13B] text-[#FFB13B]"
                    />
                    {meta.rating}
                </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
                <h2 className="mb-1 text-lg font-extrabold text-[var(--wasla-text)] transition-colors group-hover:text-[var(--wasla-accent)]">
                    {name}
                </h2>

                {language === "ar" && place.nameEn && (
                    <p className="mb-2 text-xs font-medium text-[var(--wasla-muted)]">
                        {place.nameEn}
                    </p>
                )}

                {language === "en" && place.nameAr && (
                    <p className="mb-2 text-xs font-medium text-[var(--wasla-muted)]">
                        {place.nameAr}
                    </p>
                )}

                {description && (
                    <p
                        className={`mb-4 line-clamp-2 min-h-10 text-sm leading-6 text-[var(--wasla-text-secondary)] ${
                            language === "ar" ? "text-right" : ""
                        }`}
                    >
                        {description}
                    </p>
                )}

                <div className="mb-5 mt-auto flex items-center justify-between gap-2 border-t border-[var(--wasla-border)] pt-4">
                    <div>
                        <p className="mb-1 text-[11px] font-medium text-[var(--wasla-muted)]">
                            {t.entryPrice}
                        </p>

                        <p className="inline-flex items-center gap-1 text-base font-extrabold text-[var(--wasla-accent)]">
                            <Icon name="price" className="h-4 w-4" />
                            EGP {meta.price}
                        </p>
                    </div>

                    <div className="text-end">
                        <p className="mb-1 text-[11px] font-medium text-[var(--wasla-muted)]">
                            {t.reviews}
                        </p>

                        <p className="text-sm font-bold text-[var(--wasla-text)]">
                            {meta.reviewsCount}{" "}
                            <span className="font-normal text-[var(--wasla-muted)]">
                                {t.reviewWord}
                            </span>
                        </p>
                    </div>
                </div>

                <div
                    className="mt-5 flex w-full flex-row items-center gap-3"
                    dir="ltr"
                >
                
                    <button
                        type="button"
                        onClick={() => onViewDetails(place.id)}
                        dir="ltr"
                        className="group relative flex min-w-0 flex-1 flex-nowrap items-center justify-center gap-2 overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-r from-[#F47C36] via-[#FA914C] to-[#E96A27] px-2.5 py-3.5 text-sm font-bold text-white shadow-[0_5px_18px_rgba(244,124,54,0.20)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(244,124,54,0.32)] active:scale-[0.97] before:absolute before:inset-0 before:bg-white/0 before:transition-colors before:duration-300 hover:before:bg-white/10 after:absolute after:left-[-120%] after:top-0 after:h-full after:w-1/2 after:skew-x-[-25deg] after:bg-gradient-to-r after:from-transparent after:via-white/30 after:to-transparent after:transition-all after:duration-700 hover:after:left-[150%]"
                    >
                        <span className="relative z-10 whitespace-nowrap" dir="auto">
                            {t.viewDetails}
                        </span>

                        <Icon
                            name="arrow-up-right"
                            className="relative z-10 h-4 w-4 shrink-0 text-white/80 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                        />
                    </button>

                    <a
                        href={
                            place.mapUrl ||
                            `https://www.google.com/maps?q=${place.latitude},${place.longitude}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="group relative flex min-w-0 flex-1 flex-nowrap items-center justify-center gap-2 overflow-hidden rounded-2xl border border-[var(--wasla-accent)]/40 bg-[var(--wasla-surface)] px-2.5 py-3.5 text-sm font-bold text-[var(--wasla-text)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[var(--wasla-accent)] hover:shadow-[0_8px_22px_rgba(244,124,54,0.15)] active:scale-[0.97] before:absolute before:inset-0 before:rounded-2xl before:bg-[var(--wasla-accent-soft)] before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-50"
                    >
                        <Icon
                            name="map"
                            className="relative z-10 h-5 w-5 shrink-0 text-[var(--wasla-accent)] transition-transform duration-300 group-hover:scale-110"
                        />

                        <span className="relative z-10 whitespace-nowrap" dir="auto">
                            {t.viewMap}
                        </span>
                    </a>
                </div>

                {place.imagePageUrl && (
                    <a
                        href={place.imagePageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 text-center text-[10px] text-[var(--wasla-muted)] underline transition hover:text-[var(--wasla-accent)]"
                    >
                        {t.imageSource} · {imageSource}
                    </a>
                )}
            </div>
        </article>
    );
};

/* ========================================
   Empty State
======================================== */

const EmptyState = ({ onClear, t }) => (
    <div className="rounded-2xl border border-dashed border-[var(--wasla-border-strong)] bg-[var(--wasla-surface)] px-6 py-20 text-center shadow-[var(--wasla-shadow)]">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--wasla-accent-soft)] text-[var(--wasla-accent)]">
            <Icon name="search" className="h-8 w-8" />
        </div>

        <h2 className="mb-3 text-xl font-extrabold text-[var(--wasla-text)]">
            {t.noResults}
        </h2>

        <p className="mx-auto max-w-md text-sm leading-6 text-[var(--wasla-text-secondary)]">
            {t.noResultsDesc}
        </p>

        <button
            type="button"
            onClick={onClear}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--wasla-accent)] px-6 py-3 text-sm font-bold text-white transition hover:bg-[var(--wasla-accent-dark)]"
        >
            <Icon name="reset" className="h-4 w-4" />
            {t.clearFilters}
        </button>
    </div>
);
/* ========================================
   Places Page
======================================== */

const PlacesPage = () => {
    const navigate = useNavigate();

    const { user, isAuthenticated } = useAuth();
    const { language } = usePreferences();

    const isArabic = language === "ar";
    const t = translations[language] || translations.en;

    /* ========================================
       Filters State
    ======================================== */

    const [search, setSearch] = useState("");
    const [governorate, setGovernorate] = useState("all");
    const [category, setCategory] = useState("all");
    const [maxPrice, setMaxPrice] = useState("all");
    const [minRating, setMinRating] = useState("all");
    const [showFilters, setShowFilters] = useState(false);

    /* ========================================
       Favorites State
    ======================================== */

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

    /* ========================================
       Valid Places
    ======================================== */

    const validPlaces = useMemo(() => {
        return placesData.filter(
            (place) =>
                place.id &&
                place.imageUrl &&
                Number.isFinite(place.latitude) &&
                Number.isFinite(place.longitude) &&
                (place.nameAr || place.nameEn)
        );
    }, []);

    /* ========================================
       Hero Slider
    ======================================== */

    const localHeroPlaces = useMemo(() => {
        const availablePlaces = validPlaces.filter(
            (place) => place.imageUrl
        );

        const uniquePlaces = [
            ...new Map(
                availablePlaces.map((place) => [
                    place.imageUrl,
                    place,
                ])
            ).values(),
        ];

        return uniquePlaces.slice(0, 4);
    }, [validPlaces]);

    const [heroPlaces, setHeroPlaces] = useState(localHeroPlaces);
    const [heroIndex, setHeroIndex] = useState(0);
    const [heroTextVisible, setHeroTextVisible] = useState(true);

    // Load Wikimedia images with local fallback
    useEffect(() => {
        let isMounted = true;

        const loadHeroImages = async () => {
            const shuffledPlaces = [...validPlaces]
                .filter((place) => place.nameEn && place.imageUrl)
                .sort(() => Math.random() - 0.5)
                .slice(0, 4);

            if (!shuffledPlaces.length) return;

            if (isMounted) {
                setHeroPlaces(shuffledPlaces);
                setHeroIndex(0);
            }

            const updatedPlaces = await Promise.all(
                shuffledPlaces.map(async (place) => {
                    try {
                        const image = await getPlaceImage(place.nameEn);

                        return {
                            ...place,
                            imageUrl: image?.url || place.imageUrl,
                            imagePageUrl:
                                image?.pageUrl || place.imagePageUrl,
                            imageLicense:
                                image?.license || place.imageLicense,
                            imageArtist:
                                image?.artist || place.imageArtist,
                        };
                    } catch (error) {
                        console.error(
                            `Failed to load hero image for ${place.nameEn}:`,
                            error
                        );

                        return place;
                    }
                })
            );

            if (isMounted) {
                setHeroPlaces(updatedPlaces);
                setHeroIndex(0);
            }
        };

        loadHeroImages();

        return () => {
            isMounted = false;
        };
    }, [validPlaces]);

    // Automatically change slides every 6 seconds
    useEffect(() => {
        if (heroPlaces.length <= 1) return;

        let slideTimeout;

        const interval = setInterval(() => {
            setHeroTextVisible(false);

            slideTimeout = setTimeout(() => {
                setHeroIndex(
                    (previous) =>
                        (previous + 1) % heroPlaces.length
                );

                setHeroTextVisible(true);
            }, 350);
        }, 6000);

        return () => {
            clearInterval(interval);
            clearTimeout(slideTimeout);
        };
    }, [heroPlaces.length]);

    const heroSlide =
        t.heroSlides[heroIndex % t.heroSlides.length];

    const handleSlideChange = (index) => {
        setHeroTextVisible(false);

        setTimeout(() => {
            setHeroIndex(index);
            setHeroTextVisible(true);
        }, 250);
    };

    /* ========================================
       Governorates
    ======================================== */

    const governorates = useMemo(() => {
        return [
            ...new Set(
                validPlaces
                    .map((place) => place.governorate)
                    .filter(Boolean)
            ),
        ].sort((a, b) => a.localeCompare(b, "ar"));
    }, [validPlaces]);

    /* ========================================
       Categories
    ======================================== */

    const categories = useMemo(() => {
        return [
            ...new Set(
                validPlaces
                    .map((place) => place.category)
                    .filter(Boolean)
            ),
        ].sort();
    }, [validPlaces]);

    /* ========================================
       Price Options
    ======================================== */

    const priceOptions = useMemo(
        () => [
            { value: "all", label: t.allPrices },

            ...PRICE_VALUES.map((value) => ({
                value,
                label: `EGP ${value}`,
            })),

            ...PRICE_RANGES.map((value) => ({
                value,
                label: `EGP ${value.replace("-", " – ")}`,
            })),
        ],
        [t.allPrices]
    );

    /* ========================================
       Rating Options
    ======================================== */

    const ratingOptions = useMemo(
        () => [
            { value: "all", label: t.allRatings },

            ...RATINGS.map((value) => ({
                value,
                label:
                    language === "ar"
                        ? `${value}+ ${t.stars}`
                        : `${value}+ Stars`,
            })),
        ],
        [language, t.allRatings, t.stars]
    );

    /* ========================================
       Filtering
    ======================================== */

    const filteredPlaces = useMemo(() => {
        const searchText = search.trim().toLowerCase();

        return validPlaces.filter((place) => {
            const meta = getDestinationMeta(place.id);

            const searchableFields = [
                place.nameAr,
                place.nameEn,
                place.descriptionAr,
                place.descriptionEn,
                place.governorate,
                place.category,
            ];

            const matchesSearch =
                !searchText ||
                searchableFields.some((value) =>
                    value?.toLowerCase().includes(searchText)
                );

            const matchesGovernorate =
                governorate === "all" ||
                place.governorate === governorate;

            const matchesCategory =
                category === "all" ||
                place.category === category;

            const matchesPrice = (() => {
                if (maxPrice === "all") return true;

                if (maxPrice.includes("-")) {
                    const [minimum, maximum] = maxPrice
                        .split("-")
                        .map(Number);

                    return (
                        meta.price >= minimum &&
                        meta.price <= maximum
                    );
                }

                return meta.price === Number(maxPrice);
            })();

            const matchesRating =
                minRating === "all" ||
                meta.rating >= Number(minRating);

            return (
                matchesSearch &&
                matchesGovernorate &&
                matchesCategory &&
                matchesPrice &&
                matchesRating
            );
        });
    }, [
        validPlaces,
        search,
        governorate,
        category,
        maxPrice,
        minRating,
    ]);

    /* ========================================
       Card Animation
    ======================================== */

    const cardsContainerRef = useRef(null);

    useEffect(() => {
        const cards =
            cardsContainerRef.current?.querySelectorAll(
                "[data-place-card]"
            );

        if (!cards?.length) return;

        const timers = [];

        cards.forEach((card) => {
            card.classList.remove(
                "opacity-100",
                "translate-y-0"
            );

            card.classList.add(
                "opacity-0",
                "translate-y-5"
            );
        });

        const observer = new IntersectionObserver(
            (entries) => {
                const visibleCards = entries.filter(
                    (entry) => entry.isIntersecting
                );

                visibleCards.forEach((entry, index) => {
                    const timer = setTimeout(() => {
                        entry.target.classList.remove(
                            "opacity-0",
                            "translate-y-5"
                        );

                        entry.target.classList.add(
                            "opacity-100",
                            "translate-y-0"
                        );
                    }, index * 70);

                    timers.push(timer);
                    observer.unobserve(entry.target);
                });
            },
            {
                threshold: 0.1,
                rootMargin: "0px 0px -10px 0px",
            }
        );

        cards.forEach((card) => observer.observe(card));

        return () => {
            observer.disconnect();
            timers.forEach(clearTimeout);
        };
    }, [filteredPlaces]);

    /* ========================================
       Clear Filters
    ======================================== */

    const clearFilters = () => {
        setSearch("");
        setGovernorate("all");
        setCategory("all");
        setMaxPrice("all");
        setMinRating("all");
    };

    const hasActiveFilters =
        search.trim() !== "" ||
        governorate !== "all" ||
        category !== "all" ||
        maxPrice !== "all" ||
        minRating !== "all";

    /* ========================================
       Render
    ======================================== */

    return (
        <main
            dir={isArabic ? "rtl" : "ltr"}
            className="min-h-screen bg-[var(--wasla-background)] pb-16 text-[var(--wasla-text)] transition-colors duration-300"
        >
            {/* Hero Slider */}

            <section className="relative isolate min-h-[490px] overflow-hidden bg-[#102B40]">
                {/* Background Images */}

                {heroPlaces.map((place, index) => (
                    <div
                        key={place.id}
                        className={`absolute inset-0 transition-opacity duration-1000 ${
                            index === heroIndex
                                ? "opacity-100"
                                : "opacity-0"
                        }`}
                    >
                        <img
                            src={place.imageUrl}
                            alt={place.nameEn || ""}
                            loading={index === 0 ? "eager" : "lazy"}
                            className={`h-full w-full object-cover transition-transform duration-[7000ms] ease-linear ${
                                index === heroIndex
                                    ? "scale-110"
                                    : "scale-100"
                            }`}
                            onError={(event) => {
                                event.currentTarget.style.display = "none";
                            }}
                        />
                    </div>
                ))}

                {/* Overlay */}

                <div className="absolute inset-0 bg-gradient-to-r from-[#091C2B]/95 via-[#091C2B]/80 to-[#091C2B]/30" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#091C2B]/50 to-transparent" />

                {/* Decorative Blur */}

                <div className="absolute -end-32 -top-32 h-96 w-96 rounded-full bg-[#F47C36]/15 blur-[100px]" />

                <div className="absolute -bottom-40 start-1/4 h-96 w-96 rounded-full bg-[#244D70]/40 blur-[100px]" />

                {/* Content */}

                <div className="relative mx-auto flex min-h-[490px] max-w-[1500px] items-center px-6 py-24 sm:px-10 lg:px-16">
                    <div className="max-w-3xl">
                        <div
                            className={`transition-all duration-700 ease-out ${
                                heroTextVisible
                                    ? "translate-y-0 opacity-100"
                                    : "translate-y-10 opacity-0"
                            }`}
                        >
                            <h1 className="mb-6 text-5xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-6xl lg:text-7xl">
                                {heroSlide.title}
                            </h1>

                            <p className="mb-10 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
                                {heroSlide.desc}
                            </p>
                        </div>

                        <a
                            href="#destinations"
                            className="group inline-flex items-center gap-4 rounded-full bg-[var(--wasla-accent)] px-7 py-4 text-sm font-bold text-white shadow-[0_10px_30px_rgba(244,124,54,0.25)] transition-all duration-300 hover:-translate-y-1 hover:bg-[var(--wasla-accent-dark)] hover:shadow-[0_15px_35px_rgba(244,124,54,0.35)]"
                        >
                            {t.explore}

                            <span className="transition-transform duration-300 group-hover:translate-x-1">
                                <Icon
                                    name="arrow"
                                    className={`h-5 w-5 ${
                                        isArabic ? "rotate-180" : ""
                                    }`}
                                />
                            </span>
                        </a>

                        {/* Slider Indicators */}

                        {heroPlaces.length > 1 && (
                            <div className="mt-10 flex items-center gap-3">
                                {heroPlaces.map((place, index) => (
                                    <button
                                        key={place.id}
                                        type="button"
                                        aria-label={`Slide ${index + 1}`}
                                        aria-current={
                                            heroIndex === index
                                                ? "true"
                                                : undefined
                                        }
                                        onClick={() =>
                                            handleSlideChange(index)
                                        }
                                        className={`h-2.5 rounded-full transition-all duration-300 ${
                                            heroIndex === index
                                                ? "w-10 bg-[var(--wasla-accent)]"
                                                : "w-2.5 bg-white/50 hover:bg-white"
                                        }`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Accent */}

                <div className="absolute bottom-0 start-0 h-[3px] w-full bg-gradient-to-r from-[var(--wasla-accent)] via-[var(--wasla-accent-light)] to-transparent" />
            </section>

            {/* Main Content */}

            <div
                id="destinations"
                className="mx-auto max-w-[1500px] px-4 pt-9 sm:px-6 lg:px-10"
            >
                {/* Mobile Filter Toggle */}

                <button
                    type="button"
                    onClick={() =>
                        setShowFilters((previous) => !previous)
                    }
                    aria-expanded={showFilters}
                    className="mb-5 flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-[var(--wasla-primary-dark)] to-[var(--wasla-primary)] px-5 py-4 font-bold text-white shadow-md transition hover:shadow-lg lg:hidden"
                >
                    <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[var(--wasla-accent-light)]">
                            <Icon name="filter" className="h-5 w-5" />
                        </span>

                        {t.filtersSearch}
                    </span>

                    <Icon
                        name={showFilters ? "close" : "filter"}
                        className="h-5 w-5 text-[var(--wasla-accent-light)]"
                    />
                </button>

                <div className="grid items-start gap-7 lg:grid-cols-[290px_minmax(0,1fr)] xl:grid-cols-[310px_minmax(0,1fr)]">
                    {/* Sidebar */}

                    <aside
                        className={`${
                            showFilters ? "block" : "hidden"
                        } overflow-visible rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-[var(--wasla-shadow)] lg:sticky lg:top-24 lg:flex lg:h-[calc(100vh-7rem)] lg:flex-col`}
                    >
                        {/* Sidebar Header */}

                        <div className="flex shrink-0 items-center justify-between rounded-t-2xl bg-gradient-to-r from-[var(--wasla-primary-dark)] to-[var(--wasla-primary)] px-5 py-5">
                            <h2 className="flex items-center gap-3 text-lg font-extrabold text-white">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--wasla-accent)]/20 text-[var(--wasla-accent-light)]">
                                    <Icon name="filter" className="h-6 w-6" />
                                </span>

                                {t.filters}
                            </h2>

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--wasla-accent-light)] transition hover:text-white"
                            >
                                <Icon name="reset" className="h-4 w-4" />
                                {t.clearAll}
                            </button>
                        </div>

                        {/* Filter Content */}

                        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overflow-x-visible rounded-b-2xl p-5">
                            {/* Search */}

                            <FilterField
                                icon="search"
                                label={t.searchDestination}
                            >
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder={t.searchPlaceholder}
                                    className={INPUT_CLASS}
                                />
                            </FilterField>

                            {/* Governorate */}

                            <FilterField
                                icon="location"
                                label={t.governorate}
                            >
                                <CustomSelect
                                    value={governorate}
                                    onChange={setGovernorate}
                                    placeholder={t.selectGovernorate}
                                    options={[
                                        {
                                            value: "all",
                                            label: t.allGovernorates,
                                        },
                                        ...governorates.map((item) => ({
                                            value: item,
                                            label: translateGovernorate(
                                                item,
                                                language
                                            ),
                                        })),
                                    ]}
                                />
                            </FilterField>

                            {/* Category */}

                            <FilterField
                                icon="category"
                                label={t.category}
                            >
                                <CustomSelect
                                    value={category}
                                    onChange={setCategory}
                                    placeholder={t.selectCategory}
                                    options={[
                                        {
                                            value: "all",
                                            label: t.allCategories,
                                        },
                                        ...categories.map((item) => ({
                                            value: item,
                                            label: translateCategory(
                                                item,
                                                language
                                            ),
                                        })),
                                    ]}
                                />
                            </FilterField>

                            {/* Price */}

                            <FilterField
                                icon="price"
                                label={t.priceRange}
                            >
                                <CustomSelect
                                    value={maxPrice}
                                    onChange={setMaxPrice}
                                    placeholder={t.selectPrice}
                                    options={priceOptions}
                                />
                            </FilterField>

                            {/* Rating */}

                            <FilterField
                                icon="star"
                                label={t.rating}
                                iconColor="bg-[var(--wasla-surface-alt)] text-[var(--wasla-accent)]"
                            >
                                <CustomSelect
                                    value={minRating}
                                    onChange={setMinRating}
                                    placeholder={t.selectRating}
                                    options={ratingOptions}
                                />
                            </FilterField>

                            {/* Reset */}

                            <div className="border-t border-[var(--wasla-border)] pt-5">
                                <button
                                    type="button"
                                    onClick={() => setShowFilters(false)}
                                    className="w-full rounded-xl bg-gradient-to-r from-[var(--wasla-accent)] to-[var(--wasla-accent-light)] px-5 py-3.5 text-sm font-extrabold text-white shadow-lg transition duration-300 hover:-translate-y-0.5 lg:hidden"
                                >
                                    {t.showResults}
                                </button>

                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="hidden w-full items-center justify-center gap-2 rounded-xl border border-[var(--wasla-border)] px-5 py-3 text-sm font-bold text-[var(--wasla-text)] transition hover:border-[var(--wasla-accent)] hover:bg-[var(--wasla-accent-soft)] hover:text-[var(--wasla-accent-dark)] lg:flex"
                                >
                                    <Icon name="reset" className="h-4 w-4" />
                                    {t.resetFilters}
                                </button>
                            </div>
                        </div>
                    </aside>

                    {/* Results */}

                    <section className="min-w-0">
                        {/* Results Count */}

                        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <span className="h-8 w-1.5 rounded-full bg-[var(--wasla-accent)]" />

                                <p className="text-sm font-semibold text-[var(--wasla-text-secondary)]">
                                    {t.showing}{" "}
                                    <strong className="text-[var(--wasla-text)]">
                                        {filteredPlaces.length}
                                    </strong>{" "}
                                    {isArabic
                                        ? `من ${validPlaces.length} ${t.destinations}`
                                        : `of ${validPlaces.length} ${t.destinations}`}
                                </p>
                            </div>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--wasla-accent)] transition hover:text-[var(--wasla-primary)]"
                                >
                                    <Icon name="close" className="h-4 w-4" />
                                    {t.clearActive}
                                </button>
                            )}
                        </div>

                        {/* Destination Cards */}

                        {filteredPlaces.length > 0 ? (
                            <div
                                ref={cardsContainerRef}
                                className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
                            >
                                {filteredPlaces.map((place) => (
                                    <DestinationCard
                                        key={place.id}
                                        place={place}
                                        meta={getDestinationMeta(place.id)}
                                        isFavorite={favorites.includes(
                                            place.id
                                        )}
                                        onFavorite={handleFavorite}
                                        onViewDetails={(placeId) =>
                                            navigate(`/places/${placeId}`)
                                        }
                                        language={language}
                                        t={t}
                                    />
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                onClear={clearFilters}
                                t={t}
                            />
                        )}
                    </section>
                </div>

                {/* Disclaimer */}

                <p className="mt-10 border-t border-[var(--wasla-border)] pt-5 text-xs leading-6 text-[var(--wasla-muted)]">
                    {t.disclaimer}
                </p>
            </div>
        </main>
    );
};

export default PlacesPage;