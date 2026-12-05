import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { governorates } from "../../../data/places";
import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";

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
      { threshold: 0.12 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return {
    ref: elementRef,
    className: `scroll-reveal ${isVisible ? "is-visible" : ""}`,
  };
}

function GovernoratesPage() {
  const { language } = usePreferences();

  const currentLanguage = language === "ar" ? "ar" : "en";
  const isArabic = currentLanguage === "ar";

  const content =
    {
      en: {
        hero: {
          title: "Explore Egypt's",
          highlight: "Governorates",
          description:
            "Discover Egypt's hidden gems, historic landmarks, and unforgettable destinations.",
          button: "Back to Home",
        },
        governorates: {
          title: "All Governorates",
          description: "Explore all the beautiful governorates of Egypt.",
        },
      },
      ar: {
        hero: {
          title: "اكتشف محافظات",
          highlight: "مصر",
          description:
            "اكتشف كنوز مصر المخفية ومعالمها التاريخية وأجمل الوجهات التي لا تُنسى.",
          button: "العودة للرئيسية",
        },
        governorates: {
          title: "جميع المحافظات",
          description:
            "استكشف جميع محافظات مصر الجميلة واكتشف ما يميز كل واحدة منها.",
        },
      },
    }[currentLanguage] || null;

  const t = content || {
    hero: {
      title: "Explore Egypt's",
      highlight: "Governorates",
      description:
        "Discover Egypt's hidden gems, historic landmarks, and unforgettable destinations.",
      button: "Back to Home",
    },
    governorates: {
      title: "All Governorates",
      description: "Explore all the beautiful governorates of Egypt.",
    },
  };

  const heroReveal = useScrollReveal();
  const governoratesReveal = useScrollReveal();

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      lang={currentLanguage}
      className="min-h-screen overflow-hidden bg-[#FFF8EF] text-[#10243A] transition-colors duration-300 dark:bg-[#171E27] dark:text-white"
    >
      {/* Hero Section */}
      <section
        className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] flex min-h-[480px] w-screen items-center overflow-hidden bg-cover bg-center px-7 py-20 sm:px-12 lg:px-20"
        style={{
          backgroundImage: "url('/images/governorates/alexandria.jpg')",
        }}
      >
        <div className="absolute inset-0 bg-[#10243A]/75 dark:bg-[#101820]/85"></div>
        <div
          ref={heroReveal.ref}
          className={`relative z-10 w-full max-w-2xl text-start text-white ${heroReveal.className}`}
        >
          <h1 className="text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
            {t.hero.title}
            <br />
            <span className="text-[#FF8A32]">{t.hero.highlight}</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 text-white/85 sm:text-lg">
            {t.hero.description}
          </p>

          <Link
            to="/"
            className="group mt-8 inline-flex items-center gap-3 rounded-xl bg-[#FF8A32] px-7 py-4 font-extrabold text-[#10243A] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#E87525]"
          >
            {t.hero.button}

            <ArrowRight
              size={20}
              className={`transition-transform duration-300 group-hover:translate-x-1 ${
                isArabic ? "rotate-180" : ""
              }`}
            />
          </Link>
        </div>
      </section>

      {/* All Governorates */}
      <section className="bg-[#FFF8EF] px-6 py-16 dark:bg-[#171E27]">
        <div
          ref={governoratesReveal.ref}
          className={`mx-auto max-w-7xl ${governoratesReveal.className}`}
        >
          <div className="mb-10">
            <span className="mb-3 block text-sm font-extrabold tracking-wider text-[#E87525]">
              {isArabic ? "اكتشف مصر" : "DISCOVER EGYPT"}
            </span>

            <h2 className="text-3xl font-black text-[#10243A] sm:text-4xl dark:text-white">
              {t.governorates.title}
            </h2>

            <p className="mt-3 text-[#617080] dark:text-gray-300">
              {t.governorates.description}
            </p>

            <div className="mt-5 h-1 w-20 rounded-full bg-[#FF8A32]" />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {governorates.map((governorate) => (
              <Link
                key={governorate.id}
                to={`/places?governorate=${encodeURIComponent(
                  governorate.dataName,
                )}`}
                className="group relative block h-72 overflow-hidden rounded-3xl bg-[#10243A] shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                {governorate.imageUrl && (
                  <img
                    src={governorate.imageUrl}
                    alt={isArabic ? governorate.nameAr : governorate.nameEn}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#10243A]/95 via-[#10243A]/15 to-transparent transition-opacity duration-300 group-hover:from-[#10243A]/90" />

                <div className="absolute bottom-0 start-0 flex w-full items-center justify-between p-5 text-white">
                  <div className="flex items-center gap-2">
                    <MapPin size={21} className="text-[#FF8A32]" />

                    <h3 className="text-xl font-extrabold">
                      {isArabic ? governorate.nameAr : governorate.nameEn}
                    </h3>
                  </div>

                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-all duration-300 group-hover:bg-[#FF8A32] group-hover:text-[#10243A]">
                    <ArrowRight
                      size={21}
                      className={`transition-transform duration-300 group-hover:translate-x-1 ${
                        isArabic ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default GovernoratesPage;
