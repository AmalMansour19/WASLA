import { useEffect, useState } from "react";
import { Compass } from "lucide-react";
import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";
import { getGuides } from "../services/guidesService.js";
import GuideCard from "../components/GuideCard.jsx";

function GuidesPage() {
  const { language } = usePreferences();
  const isArabic = language === "ar";

  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    getGuides()
      .then(setGuides)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-10 text-center">
        <Compass
          size={48}
          className="mx-auto mb-4 text-[var(--wasla-primary)]"
        />

        <h1 className="mb-4 text-3xl font-bold md:text-5xl">
          {isArabic ? "اكتشف المرشدين السياحيين" : "Discover Tour Guides"}
        </h1>

        <p className="mx-auto max-w-2xl text-base leading-8 text-[var(--wasla-muted)] md:text-lg">
          {isArabic
            ? "تعرف على المرشدين السياحيين المحترفين واكتشف مصر بصحبة خبراء يعرفون تفاصيلها."
            : "Meet professional tour guides and discover Egypt with people who know it best."}
        </p>
      </div>

      {loading && (
        <p className="text-center">
          {isArabic ? "جاري التحميل..." : "Loading..."}
        </p>
      )}

      {error && (
        <p className="text-center text-red-400">
          {isArabic
            ? "حصلت مشكلة في تحميل المرشدين."
            : "Failed to load guides."}
        </p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {guides.map((guide) => (
          <GuideCard key={guide.id} guide={guide} isArabic={isArabic} />
        ))}
      </div>
    </section>
  );
}

export default GuidesPage;
