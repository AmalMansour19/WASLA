
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Compass,
  CheckCircle2,
  Star,
  Pause,
  Play,
  Clock3,
  ShieldCheck,
  Globe2,
  Headset,
  Sparkles,
  Heart,
  CalendarDays,
} from "lucide-react";

import { governorates } from "../../../data/places";
import placesData from "../../../data/places-with-images.json";

import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";

import { packages } from "../../packages/packagesShared.jsx";
import { getGuides } from "../../guides/services/guidesService.js";
import GuideCard from "../../guides/components/GuideCard.jsx";
import {
  loadFavorites,
  saveFavorites,
} from "../../guides/guideUtils.js";

import { getDestinationMeta } from "../../places/data/mockDestinationMeta.js";
import { getCategoryLabel } from "../../places/utils/categoryTranslations.js";

/* =====================================================
   TRANSLATIONS
===================================================== */

const translations = {
  en: {
    hero: {
      eyebrow: "A journey through Egypt",
      explore: "Explore destinations",
      packages: "Find your trip",
    },
    discover: {
      eyebrow: "Start exploring",
      title: "Where will Egypt take you?",
      description:
        "Every destination has a different rhythm. Choose a place and start discovering what makes it special.",
      all: "Explore all destinations",
      country: "Egypt",
      open: "Explore destination",
    },
    places: {
      eyebrow: "Places worth discovering",
      title: "Find your next favorite place.",
      description:
        "From ancient landmarks to hidden gems, explore remarkable places across Egypt.",
      all: "Explore all places",
      details: "Discover place",
      rating: "Rating",
      price: "Entry price",
      reviews: "Reviews",
    },
    guides: {
      featuredEyebrow: "Discover Egypt with locals",
      featuredTitle: "Meet Your Local Guide",
      featuredDescription:
        "Find a local expert who knows the hidden details and brings every destination to life.",
      all: "Explore all guides",
      empty: "New local guides are coming soon",
    },
    packages: {
      eyebrow: "Make it a journey",
      title: "Trips worth looking forward to.",
      description:
        "Explore available tour packages, compare what is included, and find an itinerary that fits the way you want to travel.",
      all: "View all packages",
      featured: "Featured trip",
      package: "Tour package",
      duration: "Duration",
      from: "Starting from",
      person: "Per person",
      available: "Available package",
      details: "View trip details",
      currency: "EGP",
      empty: "New travel packages are coming soon",
    },
    how: {
      eyebrow: "Your journey, connected",
      title: "From inspiration to itinerary.",
      description:
        "WASLA brings the pieces of your trip together, so you can move from discovering Egypt to planning your own experience.",
      steps: [
        ["Discover", "Browse destinations and learn about the places you would love to visit."],
        ["Choose", "Explore tour packages and find local guides for your interests."],
        ["Plan", "Review your options and organize the next steps of your journey."],
      ],
    },
    why: {
      eyebrow: "Why WASLA",
      title: "More than a list of places.",
      description:
        "WASLA connects destination discovery, local guides, and tour packages in one place to make exploring Egypt easier to navigate.",
      items: [
        ["Explore in one place", "Discover destinations, guides, and trips through one platform."],
        ["Local perspectives", "Find guides who can bring more context to the places you visit."],
        ["Choices that fit you", "Explore different destinations and available travel packages."],
        ["Plan with clarity", "See useful trip information before deciding what comes next."],
      ],
    },
    stats: {
      places: "Places to discover",
      governorates: "Governorates",
      guides: "Local guides",
      packages: "Travel packages",
    },
    cta: {
      eyebrow: "Your Egypt story starts here",
      title: "Ready to see Egypt differently?",
      description:
        "Start with a place that interests you. The rest of the journey can take shape from there.",
      button: "Start exploring",
    },
  },

  ar: {
    hero: {
      eyebrow: "رحلة في قلب مصر",
      explore: "اكتشف الوجهات",
      packages: "ابحث عن رحلتك",
    },
    discover: {
      eyebrow: "ابدأ الاستكشاف",
      title: "إلى أين ستأخذك مصر؟",
      description:
        "لكل وجهة طابعها وحكايتها. اختر المكان وابدأ اكتشاف ما يجعله مميزًا.",
      all: "اكتشف كل الوجهات",
      country: "مصر",
      open: "اكتشف الوجهة",
    },
    places: {
      eyebrow: "أماكن تستحق الاكتشاف",
      title: "اكتشف مكانك المفضل القادم.",
      description:
        "من المعالم التاريخية إلى الأماكن الخفية، اكتشف أماكن استثنائية في مختلف أنحاء مصر.",
      all: "اكتشف كل الأماكن",
      details: "اكتشف المكان",
      rating: "التقييم",
      price: "سعر الدخول",
      reviews: "التقييمات",
    },
    guides: {
      featuredEyebrow: "اكتشف مصر مع أهلها",
      featuredTitle: "قابل مرشدك القادم",
      featuredDescription:
        "اختر مرشدًا يعرف تفاصيل المكان ويشاركك تجربة أقرب للحياة المصرية.",
      all: "كل المرشدين",
      empty: "نعمل على إضافة مرشدين جدد قريبًا",
    },
    packages: {
      eyebrow: "حوّل الاكتشاف إلى رحلة",
      title: "رحلات تستحق أن تنتظرها.",
      description:
        "تصفح الباقات السياحية المتاحة، وتعرف على تفاصيلها والأماكن المتضمنة فيها، واختر ما يناسب طريقة سفرك.",
      all: "عرض كل الرحلات",
      featured: "رحلة مميزة",
      package: "باقة سياحية",
      duration: "المدة",
      from: "تبدأ من",
      person: "للفرد الواحد",
      available: "باقة متاحة",
      details: "عرض تفاصيل الرحلة",
      currency: "جنيه",
      empty: "ترقبوا باقات سياحية جديدة قريبًا",
    },
    how: {
      eyebrow: "وصلة تجمع تفاصيل رحلتك",
      title: "من فكرة الرحلة إلى التخطيط.",
      description:
        "تجمع وصلة لك طرق اكتشاف الوجهات والمرشدين والباقات، لتنتقل من مجرد فكرة إلى تخطيط تجربتك القادمة.",
      steps: [
        ["اكتشف", "تصفح الوجهات وتعرف على الأماكن التي ترغب في زيارتها."],
        ["اختر", "استكشف الباقات السياحية وابحث عن مرشدين يناسبون اهتماماتك."],
        ["خطط", "راجع اختياراتك ونظم الخطوات القادمة لرحلتك."],
      ],
    },
    why: {
      eyebrow: "لماذا وصلة؟",
      title: "أكثر من مجرد قائمة أماكن.",
      description:
        "تجمع وصلة اكتشاف الوجهات والمرشدين المحليين والباقات السياحية في منصة واحدة، لتسهّل عليك استكشاف مصر.",
      items: [
        ["كل ما تحتاجه في مكان واحد", "اكتشف الوجهات والمرشدين والرحلات من خلال منصة واحدة."],
        ["رؤية من أهل المكان", "تعرف على مرشدين يضيفون إلى زيارتك معرفة وحكايات."],
        ["اختيارات تناسبك", "استكشف وجهات مختلفة وباقات سياحية متاحة."],
        ["خطط بوضوح", "اطلع على معلومات الرحلات قبل تحديد خطوتك القادمة."],
      ],
    },
    stats: {
      places: "مكانًا للاكتشاف",
      governorates: "محافظة",
      guides: "مرشدًا محليًا",
      packages: "باقة سياحية",
    },
    cta: {
      eyebrow: "حكايتك في مصر تبدأ من هنا",
      title: "مستعد تكتشف مصر بشكل مختلف؟",
      description:
        "ابدأ بمكان يثير فضولك، ودع تفاصيل رحلتك تتشكل خطوة بخطوة.",
      button: "ابدأ الاستكشاف",
    },
  },
};

/* =====================================================
   CONSTANTS & HELPERS
===================================================== */

const featuredGovernorateIds = ["giza", "luxor", "aswan", "cairo"];

const governorateNames = {
  giza: { en: "Giza", ar: "الجيزة" },
  luxor: { en: "Luxor", ar: "الأقصر" },
  aswan: { en: "Aswan", ar: "أسوان" },
  cairo: { en: "Cairo", ar: "القاهرة" },
  alex: { en: "Alexandria", ar: "الإسكندرية" },
  alexandria: { en: "Alexandria", ar: "الإسكندرية" },
  beheira: { en: "Beheira", ar: "البحيرة" },
  fayoum: { en: "Fayoum", ar: "الفيوم" },
  matrouh: { en: "Matrouh", ar: "مطروح" },
  "red-sea": { en: "Red Sea", ar: "البحر الأحمر" },
  sharqia: { en: "Sharqia", ar: "الشرقية" },
  "south-sinai": { en: "South Sinai", ar: "جنوب سيناء" },
};

const imageFallbacks = {
  giza: "/images/governorates/giza.jpg",
  luxor: "/images/governorates/luxor.jpg",
  aswan: "/images/governorates/aswan.jpg",
  cairo: "/images/governorates/cairo.jpg",
};

const getLocalized = (item, language, keys) => {
  for (const key of keys) {
    const value = item?.[key];
    if (typeof value === "string" && value.trim()) return value;
  }

  return "";
};

const getPlaceName = (place, language) =>
  getLocalized(
    place,
    language,
    language === "ar"
      ? ["nameAr", "nameEn", "name"]
      : ["nameEn", "nameAr", "name"]
  );

const getPlaceDescription = (place, language) =>
  getLocalized(
    place,
    language,
    language === "ar"
      ? ["descriptionAr", "descriptionEn", "description"]
      : ["descriptionEn", "descriptionAr", "description"]
  );

const getPackageName = (item, language) =>
  getLocalized(
    item,
    language,
    language === "ar"
      ? ["nameAr", "titleAr", "packageNameAr", "name", "title", "nameEn"]
      : ["nameEn", "titleEn", "packageNameEn", "name", "title", "nameAr"]
  );

const getPackageDescription = (item, language) =>
  getLocalized(
    item,
    language,
    language === "ar"
      ? ["descriptionAr", "overviewAr", "description", "descriptionEn"]
      : ["descriptionEn", "overviewEn", "description", "descriptionAr"]
  );

const getPackageImage = (item) =>
  item?.imageUrl ||
  item?.image ||
  item?.coverImage ||
  item?.thumbnail ||
  item?.photo ||
  "/images/egypt-pyramids.jpg";

const getPackagePrice = (item) =>
  item?.price ??
  item?.pricePerPerson ??
  item?.startingPrice ??
  item?.cost ??
  null;

const getPackageDuration = (item, language) => {
  const value =
    item?.days ??
    item?.duration ??
    item?.durationDays ??
    item?.numberOfDays;

  if (!value) return language === "ar" ? "حسب تفاصيل الرحلة" : "See details";

  if (typeof value === "string") return value;

  return language === "ar" ? `${value} أيام` : `${value} days`;
};

const getPackageId = (item) => item?.id ?? item?._id;

/* =====================================================
   REVEAL ANIMATION
===================================================== */

function Reveal({ children, className = "", delay = 0 }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: reduceMotion ? 0 : 0.65,
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}

/* =====================================================
   SECTION INTRO
===================================================== */

function SectionIntro({
  eyebrow,
  title,
  description,
  action,
  actionLabel,
  isArabic,
}) {
  const Arrow = isArabic ? ArrowLeft : ArrowRight;

  return (
    <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.22em] text-[var(--wasla-primary-light)]">
          {eyebrow}
        </p>

        <h2 className="text-3xl font-black leading-tight tracking-tight text-[var(--wasla-text)] sm:text-4xl lg:text-5xl">
          {title}
        </h2>

        {description && (
          <p className="mt-4 max-w-xl text-base leading-8 text-[var(--wasla-muted)]">
            {description}
          </p>
        )}
      </div>

      {action && (
        <Link
          to={action}
          className="group inline-flex shrink-0 items-center gap-2 font-bold text-[var(--wasla-primary)] transition hover:text-[var(--wasla-accent)]"
        >
          {actionLabel}
          <Arrow
            size={18}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      )}
    </div>
  );
}

/* =====================================================
   MAIN COMPONENT
===================================================== */

function HomePage() {
  const { language } = usePreferences();

  const isArabic = language === "ar";
  const lang = isArabic ? "ar" : "en";
  const t = translations[lang];

  const heroVideoRef = useRef(null);

  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);

  const [featuredGuides, setFeaturedGuides] = useState([]);
  const [guidesLoading, setGuidesLoading] = useState(true);
  const [favorites, setFavorites] = useState(loadFavorites);
  /* ---------- Hero Slides ---------- */

  const heroSlides = useMemo(
    () =>
      isArabic
        ? [
          {
            id: "egypt",
            type: "video",
            thumbnail: "/images/egypt-pyramids.jpg",
            title: "مصر مش حكاية واحدة...",
            accent: "دي عوالم تستحق تكتشفها.",
            description:
              "من عظمة الحضارات القديمة إلى سحر النيل والشواطئ والطبيعة. اكتشف مصر بطريقتك، واختار الحكاية اللي تبدأ منها.",
            location: "اكتشف مصر",
          },
          {
            id: "giza",
            image: "/images/governorates/giza.jpg",
            title: "هنا بدأت حكايات الحضارة.",
            accent: "اكتشف عظمة الجيزة.",
            description:
              "اقترب من آثار تركت بصمتها في تاريخ العالم، واكتشف تفاصيل مكان لا يشبه أي مكان آخر.",
            location: "الجيزة",
          },
          {
            id: "luxor",
            image: "/images/governorates/luxor.jpg",
            title: "امشِ وسط التاريخ.",
            accent: "الأقصر تحكي لك.",
            description:
              "معابد وآثار وتفاصيل تأخذك في رحلة إلى عالم الحضارة المصرية القديمة.",
            location: "الأقصر",
          },
          {
            id: "aswan",
            image: "/images/governorates/aswan.jpg",
            title: "اترك الوقت يهدأ قليلًا.",
            accent: "واكتشف سحر أسوان.",
            description:
              "النيل والطبيعة والقرى النوبية وتفاصيل حياة لها طابعها الخاص.",
            location: "أسوان",
          },
          {
            id: "alexandria",
            image: "/images/governorates/alexandria.jpg",
            title: "للبحر حكايات أخرى.",
            accent: "اكتشف روح الإسكندرية.",
            description:
              "مدينة تجمع بين البحر والتاريخ والثقافة، ولكل شارع فيها حكاية.",
            location: "الإسكندرية",
          },
        ]
        : [
          {
            id: "egypt",
            type: "video",
            thumbnail: "/images/egypt-pyramids.jpg",
            title: "Egypt is more than one story.",
            accent: "Discover a world of your own.",
            description:
              "From ancient wonders to the Nile, coastlines, and nature. Discover Egypt your way and choose where your story begins.",
            location: "Discover Egypt",
          },
          {
            id: "giza",
            image: "/images/governorates/giza.jpg",
            title: "Where civilization began.",
            accent: "Discover the wonders of Giza.",
            description:
              "Explore monuments that shaped world history and discover a destination unlike anywhere else.",
            location: "Giza",
          },
          {
            id: "luxor",
            image: "/images/governorates/luxor.jpg",
            title: "Walk through history.",
            accent: "Luxor has stories to tell.",
            description:
              "Temples, ancient monuments, and remarkable details from the world of ancient Egypt.",
            location: "Luxor",
          },
          {
            id: "aswan",
            image: "/images/governorates/aswan.jpg",
            title: "Let time slow down.",
            accent: "Discover the magic of Aswan.",
            description:
              "The Nile, beautiful landscapes, Nubian villages, and a culture with its own character.",
            location: "Aswan",
          },
          {
            id: "alexandria",
            image: "/images/governorates/alexandria.jpg",
            title: "The sea has stories too.",
            accent: "Discover Alexandria.",
            description:
              "A city where the Mediterranean meets history, culture, and a distinctive coastal spirit.",
            location: "Alexandria",
          },
        ],
    [isArabic]
  );

  const currentHeroSlide = heroSlides[activeHeroSlide];
  const Arrow = isArabic ? ArrowLeft : ArrowRight;

  /* ---------- Data ---------- */

  const featuredGovernorates = useMemo(
    () =>
      governorates.filter((item) =>
        featuredGovernorateIds.includes(item.id)
      ),
    []
  );

  const featuredPlaces = useMemo(
    () =>
      placesData
        .filter(
          (place) =>
            place?.id &&
            place?.imageUrl &&
            (place?.nameAr || place?.nameEn)
        )
        .slice(0, 3),
    []
  );

  const featuredPackages = useMemo(
    () => (Array.isArray(packages) ? packages.slice(0, 3) : []),
    []
  );

  /* ---------- Guides ---------- */

  useEffect(() => {
    let isMounted = true;

    const loadGuides = async () => {
      try {
        const guides = await getGuides();

        if (isMounted) {
          setFeaturedGuides((guides || []).slice(0, 3));
        }
      } catch (error) {
        console.error("Failed to load featured guides:", error);
      } finally {
        if (isMounted) {
          setGuidesLoading(false);
        }
      }
    };

    loadGuides();

    return () => {
      isMounted = false;
    };
  }, []);
  function toggleFavorite(id) {
    setFavorites((current) => {
      const next = current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id];

      saveFavorites(next);
      return next;
    });
  }

  /* ---------- Hero Video ---------- */

  const toggleHeroVideo = async () => {
    const video = heroVideoRef.current;

    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
      } catch (error) {
        console.error("Video playback failed:", error);
      }
    } else {
      video.pause();
    }
  };

  /* ---------- Governorate Helpers ---------- */

  const getGovernorateName = (governorate) =>
    governorateNames[governorate.id]?.[lang] ||
    (isArabic
      ? governorate.nameAr || governorate.name
      : governorate.name || governorate.nameAr);

  const getGovernorateImage = (governorate) =>
    governorate.imageUrl ||
    imageFallbacks[governorate.id] ||
    "/images/egypt-pyramids.jpg";

  /* ---------- Statistics ---------- */

  const statistics = [
    {
      icon: MapPin,
      value: placesData.length,
      label: t.stats.places,
    },
    {
      icon: Globe2,
      value: governorates.length,
      label: t.stats.governorates,
    },
    {
      icon: Headset,
      value: featuredGuides.length,
      label: t.stats.guides,
    },
    {
      icon: CalendarDays,
      value: packages.length,
      label: t.stats.packages,
    },
  ];

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      lang={lang}
      className="overflow-hidden bg-[var(--wasla-background)] text-[var(--wasla-text)]"
    >
      {/* 1. CINEMATIC HERO */}


      {/* 1. CINEMATIC HERO */}

      <section className="relative isolate h-[100svh] min-h-[900px] max-h-none overflow-hidden bg-[#102B40] text-white sm:h-screen sm:min-h-[650px] sm:max-h-[900px]">
        <AnimatePresence mode="wait" initial={false}>
          {currentHeroSlide.type === "video" ? (
            <motion.video
              key="egypt-video"
              ref={heroVideoRef}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/images/egypt-pyramids.jpg"
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9 }}
              className="absolute inset-0 -z-20 h-full w-full object-cover"
            >
              <source src="/videos/egypt-hero-1.mp4" type="video/mp4" />
            </motion.video>
          ) : (
            <motion.img
              key={currentHeroSlide.id}
              src={currentHeroSlide.image}
              alt={currentHeroSlide.location}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1 }}
              className="absolute inset-0 -z-20 h-full w-full object-cover"
            />
          )}
        </AnimatePresence>

        <div
          className={`absolute inset-0 -z-10 ${
            isArabic ? "bg-gradient-to-l" : "bg-gradient-to-r"
          } from-[#102B40]/95 via-[#102B40]/65 to-[#102B40]/5`}
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#102B40]/80 via-transparent to-[#102B40]/20" />

        <div className="relative mx-auto flex h-full max-w-7xl items-start px-5 pb-[220px] pt-28 sm:items-center sm:px-8 sm:pb-40 sm:pt-24 lg:px-10 lg:pb-44">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHeroSlide.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.65 }}
              className="me-auto w-full max-w-[680px] text-start"
            >
              <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-[#102B40]/45 px-4 py-2.5 text-xs font-bold text-white shadow-lg backdrop-blur-xl sm:mb-7 sm:gap-3 sm:px-5 sm:py-3 sm:text-sm">
                <Compass size={17} className="shrink-0 text-[var(--wasla-accent)]" />
                <span>{currentHeroSlide.location}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--wasla-accent)]" />
                <span className="text-white/65">WASLA</span>
              </div>

              <h1 className="max-w-[600px] text-[27px] font-black leading-[1.25] tracking-tight text-white drop-shadow-lg sm:text-5xl sm:leading-[1.3] lg:text-[56px] lg:leading-[1.2]">
                {currentHeroSlide.title}
                <span className="mt-2 block text-[var(--wasla-accent)] sm:mt-3">
                  {currentHeroSlide.accent}
                </span>
              </h1>

              <p className="mt-3 max-w-[500px] text-[13px] leading-6 text-white/85 drop-shadow-md sm:mt-5 sm:text-base sm:leading-7">
                {currentHeroSlide.description}
              </p>

              <div className="mt-5 flex w-full max-w-[420px] flex-col items-stretch gap-3 sm:mt-9 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-4">
                <Link
                  to="/governorates"
                  className="group inline-flex min-h-[50px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--wasla-accent)] px-5 py-3 text-center text-sm font-extrabold text-[#102B40] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#102B40] sm:min-h-[52px] sm:w-auto sm:min-w-[190px]"
                >
                  <span>{t.hero.explore}</span>
                  <Arrow
                    size={18}
                    className="shrink-0 transition-transform group-hover:translate-x-1 rtl:rotate-180"
                  />
                </Link>

                <Link
                  to="/packages"
                  className="inline-flex min-h-[50px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-center text-sm font-extrabold text-white shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:text-[#102B40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#102B40] sm:min-h-[52px] sm:w-auto sm:min-w-[190px]"
                >
                  <span>{t.hero.packages}</span>
                  <Compass size={18} className="shrink-0" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* HERO DESTINATION SELECTOR */}

        <div className="absolute inset-x-0 bottom-0 border-t border-white/15 bg-[#102B40]/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
            <div className="flex items-center justify-between gap-4 lg:block">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--wasla-accent)]">
                  {isArabic ? "رحلتك تبدأ من هنا" : "YOUR JOURNEY STARTS HERE"}
                </p>
                <p className="mt-1 text-sm font-semibold text-white/75">
                  {isArabic
                    ? "اختر وجهتك واكتشف حكايتها"
                    : "Choose a destination and discover its story"}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-white/70 lg:hidden">
                {String(activeHeroSlide + 1).padStart(2, "0")} /{" "}
                {String(heroSlides.length).padStart(2, "0")}
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-3">
              <div className="flex min-w-0 flex-1 gap-3 overflow-x-auto pb-2 lg:pb-0">
                {heroSlides.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveHeroSlide(index)}
                    aria-label={slide.location}
                    aria-pressed={activeHeroSlide === index}
                    className={`group relative h-[76px] min-w-[112px] overflow-hidden rounded-xl border-2 transition-all duration-300 sm:min-w-[140px] ${
                      activeHeroSlide === index
                        ? "border-[var(--wasla-accent)] opacity-100"
                        : "border-white/20 opacity-65 hover:border-white/70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={slide.thumbnail || slide.image}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                    <span className="absolute inset-x-2 bottom-2 text-start text-xs font-extrabold text-white">
                      {slide.location}
                    </span>
                    {activeHeroSlide === index && (
                      <span className="absolute inset-x-0 bottom-0 h-1 bg-[var(--wasla-accent)]" />
                    )}
                  </button>
                ))}
              </div>

              {currentHeroSlide.type === "video" && (
                <button
                  type="button"
                  onClick={toggleHeroVideo}
                  aria-label={isVideoPlaying ? "Pause video" : "Play video"}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition hover:bg-white hover:text-[#102B40]"
                >
                  {isVideoPlaying ? <Pause size={17} /> : <Play size={17} />}
                </button>
              )}

              <div className="hidden shrink-0 text-sm font-bold text-white/70 lg:block">
                {String(activeHeroSlide + 1).padStart(2, "0")}
                <span className="mx-1 text-white/30">/</span>
                {String(heroSlides.length).padStart(2, "0")}
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* 2. FEATURED DESTINATIONS */}

      <section className="relative overflow-hidden bg-[var(--wasla-background)] px-5 py-24 sm:px-8 lg:py-32">
        <div className="pointer-events-none absolute -right-32 top-20 h-80 w-80 rounded-full bg-[var(--wasla-accent)]/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 bottom-10 h-80 w-80 rounded-full bg-[var(--wasla-primary-light)]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <Reveal>
            <SectionIntro
              eyebrow={t.discover.eyebrow}
              title={t.discover.title}
              description={t.discover.description}
              action="/governorates"
              actionLabel={t.discover.all}
              isArabic={isArabic}
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-12 lg:grid-rows-3">
            {featuredGovernorates.map((governorate, index) => {
              const isFeatured = index === 0;

              return (
                <Reveal
                  key={governorate.id}
                  delay={index * 0.09}
                  className={
                    isFeatured
                      ? "sm:col-span-2 lg:col-span-7 lg:row-span-3"
                      : "lg:col-span-5"
                  }
                >
                  <Link
                    to={`/places?governorate=${encodeURIComponent(governorate.dataName)}`}
                    className={`group relative isolate block h-full min-h-[270px] overflow-hidden rounded-[28px] bg-[var(--wasla-primary)] shadow-lg transition duration-500 hover:-translate-y-1 hover:shadow-2xl ${isFeatured
                        ? "min-h-[540px] sm:min-h-[580px] lg:min-h-[790px]"
                        : "min-h-[270px] sm:min-h-[300px] lg:min-h-0"
                      }`}
                  >
                    <img
                      src={getGovernorateImage(governorate)}
                      alt={getGovernorateName(governorate)}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.src = "/images/egypt-pyramids.jpg";
                      }}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#102B40]/95 via-[#102B40]/20 to-[#102B40]/5 transition group-hover:from-[#102B40]/95" />

                    <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 sm:p-6 lg:p-7">
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#102B40]/50 px-4 py-2 text-[11px] font-bold tracking-wider text-white backdrop-blur-md">
                        <MapPin size={13} className="text-[var(--wasla-accent)]" />
                        {t.discover.country}
                      </span>
                      <span className="font-mono text-xs font-semibold tracking-[0.2em] text-white/65">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-6 text-start sm:p-7 lg:p-8">
                      <div className="mb-3 h-1 w-10 rounded-full bg-[var(--wasla-accent)] transition-all duration-500 group-hover:w-16" />
                      <h3
                        className={`font-black leading-tight text-white ${isFeatured
                            ? "text-4xl sm:text-5xl lg:text-6xl"
                            : "text-3xl sm:text-4xl"
                          }`}
                      >
                        {getGovernorateName(governorate)}
                      </h3>
                      <div className="mt-5 flex items-center justify-between border-t border-white/25 pt-4">
                        <span className="text-sm font-semibold text-white/90 transition-colors group-hover:text-[var(--wasla-accent)]">
                          {t.discover.open}
                        </span>
                        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 text-white transition-all group-hover:border-[var(--wasla-accent)] group-hover:bg-[var(--wasla-accent)] group-hover:text-[#102B40]">
                          <Arrow size={19} />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURED PLACES */}

      <section className="wg bg-[var(--wg-bg)] px-5 py-24 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <SectionIntro
              eyebrow={t.places.eyebrow}
              title={t.places.title}
              description={t.places.description}
              action="/places"
              actionLabel={t.places.all}
              isArabic={isArabic}
            />
          </Reveal>

          <div className="mt-10 grid items-stretch gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredPlaces.map((place, index) => {
              const name = getPlaceName(place, lang);
              const description = getPlaceDescription(place, lang);
              const meta = getDestinationMeta(place.id);

              return (
                <Reveal key={place.id} delay={index * 0.1}>
                  <article
                    className="
                      group flex h-full flex-col overflow-hidden
                      rounded-[24px]
                      border border-[var(--wasla-border)]
                      bg-[var(--wasla-surface)]
                      shadow-[0_5px_24px_var(--wasla-shadow)]
                      transition-all duration-300
                      hover:-translate-y-2
                      hover:shadow-[0_18px_40px_var(--wasla-shadow-hover)]
                    "
                  >
                    <Link
                      to={`/places/${place.id}`}
                      aria-label={name}
                      className="relative block h-[250px] shrink-0 overflow-hidden bg-[var(--wasla-surface-alt)]"
                    >
                      <img
                        src={place.imageUrl}
                        alt={name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/5" />

                      <span className="absolute start-4 top-4 rounded-full border border-white/30 bg-white/95 px-3.5 py-2 text-xs font-extrabold text-[#183B56] shadow-sm backdrop-blur">
                        {getCategoryLabel(place.category, lang) || t.places.eyebrow}
                      </span>

                      <span className="absolute bottom-4 start-4 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md">
                        <MapPin size={14} className="text-[var(--wasla-accent)]" />
                        {place.governorate || (isArabic ? "مصر" : "Egypt")}
                      </span>
                    </Link>

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="line-clamp-1 text-xl font-extrabold text-[var(--wasla-text)] transition-colors group-hover:text-[var(--wasla-primary)]">
                          {name}
                        </h3>

                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--wasla-surface-alt)] px-3 py-1.5 text-xs font-extrabold text-[var(--wasla-text)]">
                          <Star
                            size={14}
                            fill="currentColor"
                            className="text-[var(--wasla-accent)]"
                          />
                          {meta?.rating ?? "—"}
                        </span>
                      </div>

                      <p className="mt-3 min-h-[52px] line-clamp-2 text-sm leading-7 text-[var(--wasla-muted)]">
                        {description ||
                          (isArabic
                            ? "اكتشف هذا المكان واستمتع بتجربة سياحية مميزة في مصر."
                            : "Discover this destination and enjoy a memorable experience in Egypt.")}
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-[var(--wasla-surface-alt)] p-4">
                        <div>
                          <p className="text-xs font-medium text-[var(--wasla-muted)]">
                            {t.places.price}
                          </p>
                          <p className="mt-1.5 text-base font-extrabold text-[var(--wasla-primary)]">
                            {meta?.price != null
                              ? `${meta.price} ${isArabic ? "جنيه" : "EGP"}`
                              : "—"}
                          </p>
                        </div>

                        <div className="border-s border-[var(--wasla-border)] ps-4">
                          <p className="text-xs font-medium text-[var(--wasla-muted)]">
                            {t.places.reviews}
                          </p>
                          <p className="mt-1.5 text-base font-extrabold text-[var(--wasla-text)]">
                            {meta?.reviewsCount ?? "—"}
                          </p>
                        </div>
                      </div>

                      <Link
                        to={`/places/${place.id}`}
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--wasla-primary)] px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition-all duration-300 hover:bg-[var(--wasla-primary-dark)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wasla-accent)] focus-visible:ring-offset-2"
                      >
                        {t.places.details}
                        <Arrow
                          size={17}
                          className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180"
                        />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FEATURED GUIDES */}

      <section className="wg relative overflow-hidden bg-[var(--wg-bg)] px-5 py-16 sm:px-8 lg:py-20">
        <div className="pointer-events-none absolute -end-24 top-10 h-72 w-72 rounded-full bg-[var(--wg-accent)]/10 blur-3xl" />
        <div className="pointer-events-none absolute -start-24 bottom-0 h-72 w-72 rounded-full bg-[var(--wg-teal)]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <span className="mb-4 inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-[var(--wg-accent)]">
                  <span className="h-1.5 w-7 rounded-full bg-[var(--wg-accent)]" />
                  {t.guides.featuredEyebrow}
                </span>

                <h2 className="text-2xl font-black leading-tight text-[var(--wg-ink)] sm:text-3xl lg:text-4xl">
                  {t.guides.featuredTitle}
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--wg-muted)] sm:text-base">
                  {t.guides.featuredDescription}
                </p>
              </div>

              <Link
                to="/guides"
                className="wg-focus inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[var(--wg-line)] bg-[var(--wg-card)] px-6 py-3 text-sm font-extrabold text-[var(--wg-ink)] transition hover:border-[var(--wg-accent)] hover:text-[var(--wg-accent)]"
              >
                {t.guides.all}
                <Arrow size={16} />
              </Link>
            </div>
          </Reveal>

          {guidesLoading ? (
            <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-[390px] animate-pulse rounded-3xl border border-[var(--wg-line)] bg-[var(--wg-card)]"
                />
              ))}
            </div>
          ) : featuredGuides.length > 0 ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredGuides.map((guide, index) => (
                <Reveal key={guide.id || guide._id} delay={index * 0.1}>
                  <GuideCard
                    guide={guide}
                    language={lang}
                    isFavorite={favorites.includes(guide.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-3xl border border-dashed border-[var(--wg-line)] bg-[var(--wg-card)] px-6 py-14 text-center">
              <p className="text-lg font-bold text-[var(--wg-ink)]">
                {t.guides.empty}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 5. FEATURED PACKAGES */}

      <section className="bg-[var(--wasla-surface-alt)] px-5 py-24 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <SectionIntro
              eyebrow={t.packages.eyebrow}
              title={t.packages.title}
              description={t.packages.description}
              action="/packages"
              actionLabel={t.packages.all}
              isArabic={isArabic}
            />
          </Reveal>

          {featuredPackages.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredPackages.map((item, index) => {
                const id = getPackageId(item);
                const title = getPackageName(item, lang);
                const description = getPackageDescription(item, lang);
                const price = getPackagePrice(item);
                const duration = getPackageDuration(item, lang);
                const image = getPackageImage(item);

                return (
                  <Reveal key={id || index} delay={index * 0.1}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-[0_8px_30px_var(--wasla-shadow)] transition duration-500 hover:-translate-y-2 hover:shadow-[0_22px_50px_var(--wasla-shadow-hover)]">
                      <Link
                        to={id ? `/packages/${id}` : "/packages"}
                        className="relative block h-[250px] overflow-hidden bg-[var(--wasla-surface-alt)]"
                      >
                        <img
                          src={image}
                          alt={title || t.packages.package}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.src = "/images/egypt-pyramids.jpg";
                          }}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-[#102B40]/75 via-transparent to-transparent" />

                        <span className="absolute start-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#102B40]/60 px-3 py-2 text-xs font-bold text-white backdrop-blur">
                          <Sparkles size={14} className="text-[var(--wasla-accent)]" />
                          {t.packages.featured}
                        </span>

                        <span className="absolute bottom-4 start-4 rounded-full bg-[var(--wasla-accent)] px-3 py-1.5 text-xs font-bold text-[#102B40]">
                          {t.packages.package}
                        </span>
                      </Link>

                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="text-xl font-black text-[var(--wasla-text)]">
                          {title || t.packages.available}
                        </h3>

                        {description && (
                          <p className="mt-3 line-clamp-3 text-sm leading-7 text-[var(--wasla-muted)]">
                            {description}
                          </p>
                        )}

                        <div className="mt-5 flex items-center gap-2 text-sm text-[var(--wasla-muted)]">
                          <Clock3 size={17} className="text-[var(--wasla-primary-light)]" />
                          <span>{t.packages.duration}:</span>
                          <strong className="text-[var(--wasla-text)]">
                            {duration}
                          </strong>
                        </div>

                        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[var(--wasla-border)] pt-5">
                          <div>
                            <p className="text-xs text-[var(--wasla-muted)]">
                              {t.packages.from}
                            </p>
                            <p className="mt-1 text-xl font-black text-[var(--wasla-accent)]">
                              {price != null
                                ? `${Number(price).toLocaleString()} ${t.packages.currency}`
                                : isArabic
                                  ? "تواصل لمعرفة السعر"
                                  : "See package details"}
                            </p>
                            {price != null && (
                              <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                {t.packages.person}
                              </p>
                            )}
                          </div>

                          <Link
                            to={id ? `/packages/${id}` : "/packages"}
                            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--wasla-primary)] px-4 py-3 text-xs font-extrabold text-white transition hover:bg-[var(--wasla-primary-dark)] sm:text-sm"
                          >
                            {t.packages.details}
                            <Arrow size={15} />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-6 py-14 text-center">
              <p className="text-lg font-bold text-[var(--wasla-text)]">
                {t.packages.empty}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 6. HOW WASLA WORKS */}

      <section className="bg-[var(--wasla-background)] px-5 py-24 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <SectionIntro
              eyebrow={t.how.eyebrow}
              title={t.how.title}
              description={t.how.description}
              isArabic={isArabic}
            />
          </Reveal>

          <div className="relative grid gap-6 md:grid-cols-3">
            {t.how.steps.map(([title, description], index) => {
              const icons = [Compass, Heart, CalendarDays];
              const Icon = icons[index];

              return (
                <Reveal key={title} delay={index * 0.12}>
                  <div className="relative h-full rounded-[26px] border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                    <div className="mb-7 flex items-center justify-between">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--wasla-primary-soft)] text-[var(--wasla-primary)]">
                        <Icon size={25} />
                      </span>
                      <span className="font-mono text-4xl font-black text-[var(--wasla-border)]">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="text-2xl font-black text-[var(--wasla-text)]">
                      {title}
                    </h3>
                    <p className="mt-4 text-sm leading-8 text-[var(--wasla-muted)]">
                      {description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
      </main>
  );
}

export default HomePage;
