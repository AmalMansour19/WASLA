import { useState } from "react";
import { Star, MapPin, Languages, Briefcase } from "lucide-react";
import { Link } from "react-router-dom";

export const LANG_LABELS = {
  ar: { ar: "العربية", en: "Arabic" },
  en: { ar: "الإنجليزية", en: "English" },
  fr: { ar: "الفرنسية", en: "French" },
  de: { ar: "الألمانية", en: "German" },
  it: { ar: "الإيطالية", en: "Italian" },
  ru: { ar: "الروسية", en: "Russian" },
  es: { ar: "الإسبانية", en: "Spanish" },
  zh: { ar: "الصينية", en: "Chinese" },
  ja: { ar: "اليابانية", en: "Japanese" },
  tr: { ar: "التركية", en: "Turkish" },
  pl: { ar: "البولندية", en: "Polish" },
  ko: { ar: "الكورية", en: "Korean" },
};

function GuideCard({ guide, isArabic }) {
  const [imageFailed, setImageFailed] = useState(false);

  const name = isArabic
    ? guide.nameAr || guide.nameEn
    : guide.nameEn || guide.nameAr;

  const bio = isArabic
    ? guide.bioAr || guide.bioEn
    : guide.bioEn || guide.bioAr;

  const langs = (guide.languages || [])
    .map((code) => LANG_LABELS[code]?.[isArabic ? "ar" : "en"] ?? code)
    .join(isArabic ? "، " : ", ");

  const showImage = guide.imageUrl && !imageFailed;

  const initials = (name || "G")
    .split(" ")
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("");

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-white/5">
      {/* Avatar and Name */}
      <div className="flex items-center gap-4">
        {showImage ? (
          <img
            src={guide.imageUrl}
            alt={name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-20 w-20 shrink-0 rounded-full object-cover ring-4 ring-orange-100"
          />
        ) : (
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-800 to-slate-600 text-2xl font-bold text-orange-400 ring-4 ring-orange-100">
            {initials}
          </div>
        )}

        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold">{name}</h3>

          <p className="mt-1 flex items-center gap-1 text-sm opacity-70">
            <MapPin size={14} />
            {guide.governorate || (isArabic ? "غير محدد" : "Not specified")}
          </p>
        </div>
      </div>

      {/* Rating and Experience */}
      <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3 text-sm dark:bg-white/10">
        <span className="flex items-center gap-1 font-semibold">
          <Star size={16} className="fill-orange-400 text-orange-400" />
          {guide.rating > 0 ? guide.rating : isArabic ? "جديد" : "New"}
        </span>

        <span className="flex items-center gap-1 opacity-80">
          <Briefcase size={16} />
          {guide.experienceYears || 0} {isArabic ? "سنة خبرة" : "yrs exp."}
        </span>
      </div>

      {/* Bio */}
      <p className="mt-4 line-clamp-2 text-sm leading-6 opacity-70">
        {bio || (isArabic ? "لا توجد نبذة حتى الآن" : "No bio available yet.")}
      </p>

      {/* Languages */}
      <p className="mt-4 flex items-start gap-2 text-sm opacity-80">
        <Languages size={16} className="mt-0.5 shrink-0" />
        {langs || (isArabic ? "لم تُحدد اللغات" : "No languages specified")}
      </p>

      {/* Price and Actions */}
      <div className="mt-auto pt-5">
        <p className="mb-4 text-lg font-bold">
          {guide.pricePerDay || 0}{" "}
          <span className="text-sm font-normal opacity-70">
            {isArabic ? "ج.م / اليوم" : "EGP / day"}
          </span>
        </p>

        <div className="flex gap-2">
          <Link
            to={`/guides/${guide.id}`}
            className="flex-1 rounded-full border border-orange-500 px-3 py-2 text-center text-sm font-semibold text-orange-500 transition hover:bg-orange-50 dark:hover:bg-white/10"
          >
            {isArabic ? "عرض الملف" : "View Profile"}
          </Link>

          <Link
            to={`/booking?type=guide&itemId=${guide.id}`}
            className="flex-1 rounded-full bg-orange-500 px-3 py-2 text-center text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            {isArabic ? "احجز الآن" : "Book Now"}
          </Link>
        </div>
      </div>
    </article>
  );
}

export default GuideCard;
