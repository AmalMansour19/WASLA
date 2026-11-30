import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  MapPin,
  ShieldCheck,
  Star,
  Headset,
  Compass,
  Clock3,
  CheckCircle2,
  Route,
  CalendarCheck,
  UserCheck,
  ChevronDown,
  Globe2,
  Heart,
} from "lucide-react";

import { governorates } from "../../../data/places";
import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";
import { packages, daysLabel } from "../../packages/packagesShared.jsx";

/* -------------------- Scroll Reveal -------------------- */

function useScrollReveal() {
  const elementRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(element);
        }
      },
      {
        threshold: 0.12,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return {
    ref: elementRef,
    className: `scroll-reveal ${isVisible ? "is-visible" : ""}`,
  };
}

/* -------------------- Translations -------------------- */

const translations = {
  en: {
    hero: {
      badge: "Discover Egypt",
      title: "Discover Egypt ",
      title2:"Your Way",
      description:
        "Explore amazing places, plan your trip, and discover unforgettable experiences across Egypt.",
      exploreButton: "Explore Destinations",
      guideButton: "Meet Our Guides",
    },

    destinations: {
      eyebrow: "Explore Egypt",
      title: "Popular Destinations",
      description: "Discover the places that make Egypt unforgettable.",
      country: "Egypt",
      discover: "Discover More",
      viewAll: "View All Destinations",
    },

    guides: {
      eyebrow: "Discover Local Experiences",
      title: "Meet Your Local Guide",
      description:
        "Experience Egypt beyond the usual tourist spots. Discover its history, culture, and hidden gems through the knowledge of local guides.",
      rating: "Customer Rating",
      features: [
        {
          title: "Local Knowledge",
          description:
            "Learn the stories and history behind every destination.",
        },
        {
          title: "Authentic Experiences",
          description:
            "Discover local culture and places beyond the usual routes.",
        },
        {
          title: "Trusted Guides",
          description:
            "Connect with guides who help make your journey memorable.",
        },
      ],
      button: "Meet Our Guides",
    },

    packages: {
      eyebrow: "Travel Your Way",
      title: "Tour Packages",
      description:
        "Explore our selected travel experiences and discover Egypt.",
      featured: "Featured Package",
      startingFrom: "Starting from",
      viewDetails: "View Package Details",
      allPackages: "All Packages",
      available: "Available Package",
      perPerson: "Per person",
      currency: "EGP",
      placesIncluded: "Places included",
      browseButton: "Browse Packages",
    },

    howItWorks: {
      eyebrow: "Simple & Easy",
      title: "How WASLA Works",
      description:
        "Everything you need to plan your Egyptian adventure in a few simple steps.",
      step: "Step",
      steps: [
        {
          title: "Explore Destinations",
          description:
            "Discover Egypt's amazing destinations and find the places you want to visit.",
        },
        {
          title: "Choose Your Experience",
          description:
            "Find trusted guides and explore tour packages that suit your interests.",
        },
        {
          title: "Plan Your Trip",
          description:
            "Organize your travel details and get ready for an unforgettable journey.",
        },
      ],
    },

    planning: {
      eyebrow: "Make It Yours",
      title: "Plan Your Perfect Trip",
      description:
        "Discover amazing experiences and explore tour packages that match your interests and travel style.",
      features: [
        "Discover amazing destinations across Egypt.",
        "Find local guides and authentic experiences.",
        "Choose tour packages that suit your interests.",
        "Organize your next adventure easily.",
      ],
      button: "Start Planning",
    },

    whyUs: {
      eyebrow: "The WASLA Difference",
      title: "Why Choose WASLA?",
      description:
        "We make discovering Egypt and planning your journey easier and more enjoyable.",
      features: [
        {
          title: "Trusted & Verified Guides",
          description:
            "Discover local guides and learn more about their experiences.",
        },
        {
          title: "Curated Tour Packages",
          description: "Explore selected travel experiences across Egypt.",
        },
        {
          title: "Helpful Customer Support",
          description:
            "Get help whenever you need it during your planning journey.",
        },
        {
          title: "Easy Trip Planning",
          description:
            "Find destinations and organize your travel experience in one place.",
        },
      ],
    },

    faq: {
      eyebrow: "Need Help?",
      title: "Frequently Asked Questions",
      description: "Some answers to help you plan your trip.",
      questions: [
        {
          question: "What is WASLA?",
          answer:
            "WASLA helps travelers discover destinations in Egypt, explore tour packages, and find local guides.",
        },
        {
          question: "How can I find a tour guide?",
          answer:
            "Visit the Guides page to discover local guides and learn more about their experiences.",
        },
        {
          question: "Can I explore destinations before choosing a package?",
          answer:
            "Yes. You can browse destinations and places before deciding which experience is right for you.",
        },
        {
          question: "How can I explore tour packages?",
          answer:
            "Visit the Tour Packages page to explore the available travel experiences.",
        },
      ],
    },

    finalCta: {
      title: "Ready to Explore Egypt?",
      description:
        "Discover new places, meet local guides, and create unforgettable travel memories.",
      button: "Start Exploring",
    },
  },

  ar: {
    hero: {
      badge: "اكتشف مصر",
      title: "اكتشف مصر ",
      title2:"بطريقتك الخاصة",
      description:
        "استكشف أماكن رائعة، وخطط لرحلتك، واكتشف تجارب لا تُنسى في جميع أنحاء مصر.",
      exploreButton: "اكتشف الوجهات",
      guideButton: "تعرف على المرشدين",
    },

    destinations: {
      eyebrow: "استكشف مصر",
      title: "أشهر الوجهات السياحية",
      description: "اكتشف الأماكن التي تجعل مصر وجهة لا تُنسى.",
      country: "مصر",
      discover: "اكتشف المزيد",
      viewAll: "عرض كل الوجهات",
    },

    guides: {
      eyebrow: "اكتشف التجارب المحلية",
      title: "اكتشف مصر مع مرشد محلي",
      description:
        "استمتع بتجربة مصر بشكل مختلف. اكتشف تاريخها وثقافتها وأماكنها المميزة من خلال خبرة المرشدين المحليين.",
      rating: "تقييم العملاء",
      features: [
        {
          title: "معرفة محلية",
          description: "تعرف على القصص والتاريخ وراء كل وجهة سياحية.",
        },
        {
          title: "تجارب حقيقية",
          description:
            "اكتشف الثقافة المحلية والأماكن بعيدًا عن الطرق التقليدية.",
        },
        {
          title: "مرشدون موثوقون",
          description: "تواصل مع مرشدين يساعدونك على الاستمتاع برحلة مميزة.",
        },
      ],
      button: "اكتشف المرشدين",
    },

    packages: {
      eyebrow: "سافر بطريقتك",
      title: "الرحلات السياحية",
      description: "استكشف مجموعة من الرحلات المختارة واكتشف جمال مصر.",
      featured: "رحلة مميزة",
      startingFrom: "تبدأ من",
      viewDetails: "عرض تفاصيل الرحلة",
      allPackages: "كل الرحلات",
      available: "رحلة متاحة",
      perPerson: "للفرد الواحد",
      currency: "جنيه",
      placesIncluded: "الأماكن المتضمنة",
      browseButton: "استكشف الرحلات",
    },

    howItWorks: {
      eyebrow: "بسهولة وببساطة",
      title: "كيف تعمل وصلة؟",
      description: "كل ما تحتاجه لتخطيط مغامرتك في مصر في خطوات بسيطة.",
      step: "الخطوة",
      steps: [
        {
          title: "اكتشف الوجهات",
          description:
            "اكتشف الوجهات السياحية الرائعة في مصر واختر الأماكن التي تريد زيارتها.",
        },
        {
          title: "اختر تجربتك",
          description:
            "اعثر على مرشدين موثوقين واستكشف الرحلات التي تناسب اهتماماتك.",
        },
        {
          title: "خطط لرحلتك",
          description: "نظم تفاصيل رحلتك واستعد لتجربة سياحية لا تُنسى.",
        },
      ],
    },

    planning: {
      eyebrow: "اجعلها رحلتك الخاصة",
      title: "خطط لرحلتك المثالية",
      description:
        "اكتشف تجارب رائعة واستمتع برحلات سياحية تناسب اهتماماتك وأسلوب سفرك.",
      features: [
        "اكتشف وجهات سياحية رائعة في جميع أنحاء مصر.",
        "اعثر على مرشدين محليين وتجارب مميزة.",
        "اختر الرحلات التي تناسب اهتماماتك.",
        "نظم مغامرتك القادمة بسهولة.",
      ],
      button: "ابدأ التخطيط",
    },

    whyUs: {
      eyebrow: "ما يميز وصلة",
      title: "لماذا تختار وصلة؟",
      description: "نجعل اكتشاف مصر والتخطيط لرحلتك أسهل وأكثر متعة.",
      features: [
        {
          title: "مرشدون موثوقون ومعتمدون",
          description: "اكتشف المرشدين المحليين وتعرف على خبراتهم وتجاربهم.",
        },
        {
          title: "رحلات سياحية مختارة",
          description: "استكشف تجارب ورحلات سياحية مميزة في جميع أنحاء مصر.",
        },
        {
          title: "دعم ومساعدة للعملاء",
          description:
            "احصل على المساعدة عندما تحتاج إليها أثناء التخطيط لرحلتك.",
        },
        {
          title: "تخطيط سهل للرحلات",
          description: "اكتشف الوجهات ونظم تجربة سفرك من مكان واحد.",
        },
      ],
    },

    faq: {
      eyebrow: "هل تحتاج إلى مساعدة؟",
      title: "الأسئلة الشائعة",
      description: "إليك بعض الإجابات التي تساعدك في التخطيط لرحلتك.",
      questions: [
        {
          question: "ما هي وصلة؟",
          answer:
            "وصلة تساعد المسافرين على اكتشاف الوجهات السياحية في مصر واستكشاف الرحلات والعثور على مرشدين محليين.",
        },
        {
          question: "كيف يمكنني العثور على مرشد سياحي؟",
          answer:
            "انتقل إلى صفحة المرشدين السياحيين لاستكشاف المرشدين المحليين والتعرف على تجاربهم.",
        },
        {
          question: "هل يمكنني استكشاف الوجهات قبل اختيار رحلة؟",
          answer:
            "نعم، يمكنك تصفح الوجهات والأماكن السياحية قبل تحديد التجربة المناسبة لك.",
        },
        {
          question: "كيف يمكنني استكشاف الرحلات السياحية؟",
          answer:
            "انتقل إلى صفحة الرحلات السياحية لاستكشاف التجارب والرحلات المتاحة.",
        },
      ],
    },

    finalCta: {
      title: "هل أنت مستعد لاكتشاف مصر؟",
      description:
        "اكتشف أماكن جديدة، وتعرف على مرشدين محليين، واصنع ذكريات سفر لا تُنسى.",
      button: "ابدأ الاستكشاف",
    },
  },
};

/*  Governorates */

const featuredGovernorateIds = ["giza", "luxor", "aswan", "cairo"];

const featuredGovernorates = governorates.filter((governorate) =>
  featuredGovernorateIds.includes(governorate.id)
);

const governorateNames = {
  giza: { en: "Giza", ar: "الجيزة" },
  luxor: { en: "Luxor", ar: "الأقصر" },
  aswan: { en: "Aswan", ar: "أسوان" },
  cairo: { en: "Cairo", ar: "القاهرة" },
  alex: { en: "Alexandria", ar: "الإسكندرية" },
  beheira: { en: "Beheira", ar: "البحيرة" },
  fayoum: { en: "Fayoum", ar: "الفيوم" },
  matrouh: { en: "Matrouh", ar: "مطروح" },
  "red-sea": { en: "Red Sea", ar: "البحر الأحمر" },
  sharqia: { en: "Sharqia", ar: "الشرقية" },
  "south-sinai": { en: "South Sinai", ar: "جنوب سيناء" },
};

/* Random Guide Images  */

const guideImages = [
  "/images/governorates/red-sea.jpg",
  "/images/governorates/giza.jpg",
  "/images/governorates/luxor.jpg",
  "/images/governorates/fayoum.jpg",
  "/images/governorates/aswan.jpg",
  "/images/governorates/cairo.jpg",
];

const getRandomGuideImage = () =>
  guideImages[Math.floor(Math.random() * guideImages.length)];

/*  Featured Tour Packages  */

const featuredPackages = packages.filter((pkg) =>
  [1, 2].includes(pkg.id)
);

/*  Reusable Section Heading  */

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  actionLabel,
  isArabic,
}) {
  const Arrow = isArabic ? ArrowLeft : ArrowRight;

  return (
    <div className="mb-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
      <div className="text-center sm:text-start">
        <span className="mb-3 inline-block text-sm font-bold uppercase tracking-widest text-[#E87525]">
          {eyebrow}
        </span>

        <h2 className="text-3xl font-black text-[#10243A] dark:text-white sm:text-4xl">
          {title}
        </h2>

        {description && (
          <p className="mt-3 text-[#617080] dark:text-gray-300">
            {description}
          </p>
        )}

        <div className="mt-5 h-1 w-20 rounded-full bg-[#FF8A32]" />
      </div>

      {action && (
        <Link
          to={action}
          className="group inline-flex items-center gap-2 font-bold text-[#10243A] transition-colors hover:text-[#E87525] dark:text-white"
        >
          {actionLabel}

          <Arrow
            size={20}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </Link>
      )}
    </div>
  );
}

/*  Home Page */

function HomePage() {
  const { language } = usePreferences();

  const isArabic = language === "ar";
  const currentLanguage = isArabic ? "ar" : "en";

  const content = translations[currentLanguage] || null;

  const t = content || translations.en;

  const Arrow = isArabic ? ArrowLeft : ArrowRight;

  const [guideImage] = useState(getRandomGuideImage);

  const heroReveal = useScrollReveal();
  const destinationsReveal = useScrollReveal();
  const guidesReveal = useScrollReveal();
  const packagesReveal = useScrollReveal();
  const howItWorksReveal = useScrollReveal();
  const planningReveal = useScrollReveal();
  const faqReveal = useScrollReveal();
  const ctaReveal = useScrollReveal();

  const getGovernorateName = (governorate) =>
    governorateNames[governorate.id]?.[currentLanguage] ||
    (isArabic
      ? governorate.nameAr || governorate.name
      : governorate.name || governorate.nameAr);

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      lang={currentLanguage}
      className="min-h-screen overflow-hidden bg-[#FFF8EF] text-[#10243A] transition-colors duration-300 dark:bg-[#171E27] dark:text-white"
    >
      {/*  HERO */}

      <section className="relative isolate min-h-[690px] overflow-hidden bg-[#10243A]">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/images/egypt-poster.jpg"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        >
          <source src="/videos/egypt-hero.mp4" type="video/mp4" />
        </video>

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#10243A]/95 via-[#183B56]/75 to-[#10243A]/20" />

        <div
          ref={heroReveal.ref}
          className={`mx-auto flex min-h-[690px] max-w-7xl flex-col justify-center px-5 pb-24 pt-28 sm:px-8 lg:px-10 ${heroReveal.className}`}
        >
          <div className="max-w-2xl">

            <h1 className="max-w-2xl text-5xl font-black leading-[1.15] tracking-tight text-white sm:text-6xl lg:text-7xl">
              {t.hero.title}
            </h1>
            <h1 className="max-w-2xl text-5xl font-black leading-[1.15] tracking-tight text-[#FF8A32] sm:text-6xl lg:text-7xl">
              {t.hero.title2}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-white/90 sm:text-lg">
              {t.hero.description}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/governorates"
                className="group inline-flex items-center gap-3 rounded-xl bg-[#FF8A32] px-7 py-4 font-extrabold text-[#10243A] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFAD65]"
              >
                {t.hero.exploreButton}
                <Arrow size={20} />
              </Link>

              <Link
                to="/guides"
                className="inline-flex items-center gap-3 rounded-xl border border-white/50 bg-white/10 px-7 py-4 font-extrabold text-white backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-[#10243A]"
              >
                {t.hero.guideButton}
                <Compass size={20} />
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 start-0 h-1.5 w-full bg-gradient-to-r from-[#10243A] via-[#FF8A32] to-[#10243A]" />
      </section>

      {/* POPULAR DESTINATIONS  */}

      <section className="bg-[#FFF8EF] px-6 pb-20 pt-20 dark:bg-[#171E27]">
        <div
          ref={destinationsReveal.ref}
          className={`mx-auto max-w-7xl ${destinationsReveal.className}`}
        >
          <SectionHeading
            eyebrow={t.destinations.eyebrow}
            title={t.destinations.title}
            description={t.destinations.description}
            action="/governorates"
            actionLabel={t.destinations.viewAll}
            isArabic={isArabic}
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredGovernorates.map((governorate) => (
              <Link
                key={governorate.id}
                to={`/places?governorate=${encodeURIComponent(
                  governorate.dataName
                )}`}
                className="group relative block h-80 overflow-hidden rounded-3xl bg-[#10243A] shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-xl"
              >
                {governorate.imageUrl && (
                  <img
                    src={governorate.imageUrl}
                    alt={getGovernorateName(governorate)}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#10243A]/95 via-[#10243A]/15 to-transparent" />

                <div className="absolute bottom-0 start-0 flex w-full items-center justify-between p-6 text-white">
                  <div className="flex items-center gap-2">
                    <MapPin size={21} className="text-[#FFAD65]" />

                    <h3 className="text-xl font-bold">
                      {getGovernorateName(governorate)}
                    </h3>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur-sm transition-all duration-300 group-hover:border-[#FF8A32] group-hover:bg-[#FF8A32]">
                    <Arrow size={21} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* MEET YOUR LOCAL GUIDE */}

      <section className="bg-[#F3EDE3] px-6 py-20 dark:bg-[#202A35]">
        <div
          ref={guidesReveal.ref}
          className={`mx-auto max-w-7xl ${guidesReveal.className}`}
        >
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="group relative min-h-[380px] overflow-hidden rounded-[30px] shadow-xl sm:min-h-[480px]">
              <img
                src={guideImage}
                alt={
                  isArabic
                    ? "تجربة سياحية في مصر"
                    : "Discover Egypt with a local guide"
                }
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>

            <div>
              <span className="text-sm font-bold uppercase tracking-widest text-[#E87525]">
                {t.guides.eyebrow}
              </span>

              <h2 className="mt-4 text-3xl font-black leading-tight text-[#10243A] dark:text-white sm:text-4xl lg:text-5xl">
                {t.guides.title}
              </h2>

              <p className="mt-6 text-base leading-8 text-[#617080] dark:text-gray-300 sm:text-lg">
                {t.guides.description}
              </p>

              <div className="mt-8 space-y-6">
                {t.guides.features.map((feature, index) => {
                  const FeatureIcon = [Globe2, Heart, ShieldCheck][index];

                  return (
                    <div
                      key={feature.title}
                      className="flex items-start gap-4"
                    >
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                          index === 1
                            ? "bg-[#FF8A32]/15"
                            : "bg-[#287C78]/15"
                        }`}
                      >
                        <FeatureIcon
                          size={25}
                          className={
                            index === 1 ? "text-[#E87525]" : "text-[#287C78]"
                          }
                        />
                      </div>

                      <div>
                        <h3 className="font-extrabold text-[#10243A] dark:text-white">
                          {feature.title}
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-[#617080] dark:text-gray-300">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Link
                to="/guides"
                className="group mt-9 inline-flex items-center gap-3 rounded-xl bg-[#FF8A32] px-7 py-4 font-extrabold text-[#10243A] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFAD65]"
              >
                {t.guides.button}
                <Arrow size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TOUR PACKAGES*/}
       
<section className="bg-[#FFF8EF] px-6 py-20 dark:bg-[#171E27]">
  <div
    ref={packagesReveal.ref}
    className={`mx-auto max-w-7xl ${packagesReveal.className}`}
  >
    <SectionHeading
      eyebrow={t.packages.eyebrow}
      title={t.packages.title}
      description={t.packages.description}
      action="/packages"
      actionLabel={t.packages.allPackages}
      isArabic={isArabic}
    />

    <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
      {featuredPackages.map((tour) => (
        <article
          key={tour.id}
          className="group overflow-hidden rounded-3xl border border-[#E8E5DE] bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl dark:border-white/10 dark:bg-[#202A35]"
        >
          <div className="relative h-64 overflow-hidden">
            <img
              src={tour.image || "/images/governorates/giza.jpg"}
              alt={isArabic ? tour.nameAr : tour.nameEn}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.src =
                  "/images/governorates/luxor.jpg";
              }}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

            <span className="absolute start-5 top-5 rounded-full bg-[#FF8A32] px-4 py-2 text-xs font-extrabold text-[#10243A] shadow-md">
              {tour.popular
                ? isArabic
                  ? "الأكثر طلبًا"
                  : "Popular"
                : isArabic
                  ? "رحلة سياحية"
                  : "Tour Package"}
            </span>

            <div className="absolute bottom-5 start-5 flex items-center gap-2 text-white">
              <Star
                size={17}
                className="fill-[#FF8A32] text-[#FF8A32]"
              />
              <span className="font-bold">{tour.rating}</span>
            </div>
          </div>

          <div className="p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-[#617080] dark:text-gray-300">
                <Clock3 size={17} className="text-[#E87525]" />
                {daysLabel(tour.days, isArabic)}
              </div>

              <span className="flex items-center text-sm font-bold text-[#287C78] dark:text-[#70C5B8]">
                <CheckCircle2 size={15} className="me-1 inline" />
                {t.packages.available}
              </span>
            </div>

            <h3 className="text-2xl font-black text-[#10243A] transition-colors group-hover:text-[#E87525] dark:text-white">
              {isArabic ? tour.nameAr : tour.nameEn}
            </h3>

            <p className="mt-3 min-h-12 text-sm leading-6 text-[#617080] dark:text-gray-300">
              {isArabic
                ? `استمتع برحلة ${daysLabel(tour.days, true)} لزيارة ${tour.placesAr.slice(0, 3).join("، ")}.`
                : `Enjoy a ${daysLabel(tour.days, false).toLowerCase()} journey visiting ${tour.placesEn.slice(0, 3).join(", ")}.`}
            </p>

            <div className="mt-5">
              <p className="mb-3 text-sm font-bold text-[#10243A] dark:text-white">
                {t.packages.placesIncluded}
              </p>

              <div className="flex flex-wrap gap-2">
                {(isArabic ? tour.placesAr : tour.placesEn)
                  .slice(0, 4)
                  .map((place) => (
                    <span
                      key={place}
                      className="rounded-lg bg-[#287C78]/10 px-3 py-2 text-xs font-semibold text-[#287C78] dark:bg-[#287C78]/20 dark:text-[#8BD5CA]"
                    >
                      {place}
                    </span>
                  ))}
              </div>
            </div>

            <div className="my-6 border-t border-[#E8E5DE] dark:border-white/10" />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="block text-xs text-[#617080] dark:text-gray-400">
                  {t.packages.startingFrom}
                </span>

                <p className="mt-1 text-2xl font-black text-[#10243A] dark:text-white">
                  {tour.price.toLocaleString(
                    isArabic ? "ar-EG" : "en-US"
                  )}

                  <span className="ms-1 text-sm font-semibold">
                    {t.packages.currency}
                  </span>
                </p>

                <span className="text-xs text-[#617080] dark:text-gray-400">
                  {t.packages.perPerson}
                </span>
              </div>

              <Link
                to={`/packages/${tour.id}`}
                className="group/button inline-flex items-center gap-2 rounded-xl border border-[#E8E5DE] px-5 py-3 font-bold text-[#10243A] transition-all duration-300 hover:border-[#FF8A32] hover:bg-[#FF8A32] hover:text-[#10243A] dark:border-white/15 dark:text-white"
              >
                {t.packages.viewDetails}

                <Arrow
                  size={18}
                  className={`transition-transform ${
                    isArabic
                      ? "group-hover/button:-translate-x-1"
                      : "group-hover/button:translate-x-1"
                  }`}
                />
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  </div>
</section>


      {/*  HOW WASLA WORKS  */}

      <section className="bg-[#F3EDE3] px-6 py-20 dark:bg-[#202A35]">
        <div
          ref={howItWorksReveal.ref}
          className={`mx-auto max-w-7xl ${howItWorksReveal.className}`}
        >
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-[#E87525]">
              {t.howItWorks.eyebrow}
            </span>

            <h2 className="mt-3 text-3xl font-black text-[#10243A] dark:text-white sm:text-4xl">
              {t.howItWorks.title}
            </h2>

            <p className="mt-4 leading-7 text-[#617080] dark:text-gray-300">
              {t.howItWorks.description}
            </p>

            <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-[#FF8A32]" />
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {t.howItWorks.steps.map((step, index) => {
              const StepIcon = [Globe2, UserCheck, CalendarCheck][index];

              return (
                <div
                  key={index}
                  className="relative rounded-3xl border border-[#E8E5DE] bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl dark:border-white/10 dark:bg-[#171E27]"
                >
                  <span className="absolute end-7 top-6 text-4xl font-black text-[#FF8A32]/20">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF8A32]/15 text-[#E87525]">
                    <StepIcon size={30} />
                  </div>

                  <h3 className="mb-3 text-xl font-black text-[#10243A] dark:text-white">
                    {step.title}
                  </h3>

                  <p className="leading-7 text-[#617080] dark:text-gray-300">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PLAN YOUR TRIP */}

      <section className="bg-[#FFF8EF] px-6 pb-20 pt-20 dark:bg-[#171E27]">
        <div
          ref={planningReveal.ref}
          className={`mx-auto grid max-w-7xl grid-cols-1 gap-8 lg:grid-cols-12 ${planningReveal.className}`}
        >
          <div className="relative grid min-h-[350px] grid-cols-1 gap-8 overflow-hidden rounded-[30px] border border-[#E8E5DE] bg-white p-6 shadow-sm sm:p-10 lg:col-span-8 lg:grid-cols-2 lg:items-center lg:gap-8 dark:border-white/10 dark:bg-[#202A35]">
            <div className="absolute -end-16 -top-16 h-56 w-56 rounded-full bg-[#FF8A32]/10 blur-3xl" />

            <div className="relative z-10 w-full">
              <span className="text-sm font-bold uppercase tracking-widest text-[#E87525]">
                {t.planning.eyebrow}
              </span>

              <h2 className="mt-3 text-3xl font-black leading-tight text-[#10243A] dark:text-white sm:text-4xl">
                {t.planning.title}
              </h2>

              <p className="mt-5 max-w-lg text-base leading-7 text-[#617080] dark:text-gray-300 sm:text-lg">
                {t.planning.description}
              </p>

              <Link
                to="/packages"
                className="group my-5 inline-flex items-center gap-3 rounded-xl bg-[#FF8A32] px-7 py-4 font-extrabold text-[#10243A] shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFAD65]"
              >
                {t.planning.button}
                <Arrow size={20} />
              </Link>
            </div>

            <div className="relative z-10 grid w-full grid-cols-2 items-center gap-3 sm:gap-5">
              <div className="h-36 rotate-[-4deg] overflow-hidden rounded-2xl border-4 border-[#E8E5DE] shadow-xl transition-transform duration-500 hover:-translate-y-2 dark:border-white/10 sm:h-48">
                <img
                  src="/images/governorates/fayoum.jpg"
                  alt={isArabic ? "استكشف الفيوم" : "Explore Fayoum"}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-8 h-36 rotate-[4deg] overflow-hidden rounded-2xl border-4 border-[#E8E5DE] shadow-xl transition-transform duration-500 hover:-translate-y-2 dark:border-white/10 sm:h-48">
                <img
                  src="/images/governorates/luxor.jpg"
                  alt={isArabic ? "استكشف الأقصر" : "Explore Luxor"}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/*  WHY CHOOSE WASLA */}

          <div className="flex min-h-[350px] flex-col justify-center rounded-[30px] border border-[#E8E5DE] bg-white p-8 shadow-sm lg:col-span-4 lg:p-7 dark:border-white/10 dark:bg-[#202A35]">
            <span className="mb-3 text-sm font-bold uppercase tracking-widest text-[#E87525]">
              {t.whyUs.eyebrow}
            </span>

            <h2 className="mb-9 text-2xl font-black text-[#10243A] dark:text-white sm:text-3xl">
              {t.whyUs.title}
            </h2>

            <div className="space-y-6">
              {t.whyUs.features.slice(0, 3).map((feature, index) => {
                const FeatureIcon = [ShieldCheck, Star, Headset][index];

                return (
                  <div key={feature.title} className="flex items-center gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                        index === 1 ? "bg-[#FF8A32]/15" : "bg-[#287C78]/15"
                      }`}
                    >
                      <FeatureIcon
                        size={28}
                        className={
                          index === 1
                            ? "fill-[#FF8A32] text-[#E87525]"
                            : "text-[#287C78] dark:text-[#8BD5CA]"
                        }
                      />
                    </div>

                    <p className="font-bold text-[#10243A] dark:text-white">
                      {feature.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ  */}

      <section className="bg-[#F3EDE3] px-6 py-20 dark:bg-[#202A35]">
        <div
          ref={faqReveal.ref}
          className={`mx-auto max-w-4xl ${faqReveal.className}`}
        >
          <div className="mb-12 text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-[#E87525]">
              {t.faq.eyebrow}
            </span>

            <h2 className="mt-3 text-3xl font-black text-[#10243A] dark:text-white sm:text-4xl">
              {t.faq.title}
            </h2>

            <p className="mt-4 text-[#617080] dark:text-gray-300">
              {t.faq.description}
            </p>

            <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-[#FF8A32]" />
          </div>

          <div className="space-y-4">
            {t.faq.questions.map((item, index) => (
              <details
                key={index}
                className="group rounded-2xl border border-[#E8E5DE] bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#171E27]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-[#10243A] dark:text-white">
                  <span>{item.question}</span>

                  <ChevronDown
                    size={20}
                    className="shrink-0 text-[#E87525] transition-transform duration-300 group-open:rotate-180"
                  />
                </summary>

                <p className="mt-4 border-t border-[#E8E5DE] pt-4 leading-7 text-[#617080] dark:border-white/10 dark:text-gray-300">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}

      <section className="bg-[#FFF8EF] px-5 py-16 dark:bg-[#171E27] sm:px-6 sm:py-20">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-[#FF8A32] px-6 py-14 text-center shadow-xl sm:px-12 sm:py-20">
          <div className="absolute -start-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

          <div className="absolute -bottom-24 -end-20 h-72 w-72 rounded-full bg-[#E87525]/30 blur-3xl" />

          <div
            ref={ctaReveal.ref}
            className={`relative z-10 mx-auto max-w-3xl ${ctaReveal.className}`}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#10243A]/20 bg-white/15 px-5 py-2 text-sm font-bold text-[#10243A]">
              <Route size={17} />
              WASLA
            </span>

            <h2 className="mt-6 text-3xl font-black leading-tight text-[#10243A] sm:text-5xl">
              {t.finalCta.title}
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#10243A]/75 sm:text-lg">
              {t.finalCta.description}
            </p>

            <Link
              to="/places"
              className="group my-5 inline-flex items-center gap-3 rounded-xl bg-[#10243A] px-7 py-4 font-extrabold text-white shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-[#183B56]"
            >
              {t.finalCta.button}
              <Arrow size={20} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
