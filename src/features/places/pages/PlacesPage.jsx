
const DestinationCard = ({
  place,
  meta,
  isFavorite,
  onFavorite,
  onViewDetails,
  language = "en",
}) => {
  const isArabic = language === "ar";

  const name = isArabic
    ? place.nameAr || place.nameEn || ""
    : place.nameEn || place.nameAr || "";

  const description = isArabic
    ? place.descriptionAr || place.descriptionEn || ""
    : place.descriptionEn || place.descriptionAr || "";

  const governorate = place.governorate || "";
  const category = getCategoryLabel(place.category, language) ||
    place.category?.replaceAll("_", " ") ||
    (isArabic ? "وجهة سياحية" : "Destination");

  const imageSource = place.imageLicense || place.imageSource;

  const labels = {
    destination: isArabic ? "وجهة سياحية" : "Destination",
    addFavorite: isArabic ? "أضف للمفضلة" : "Add to favorites",
    removeFavorite: isArabic ? "إزالة من المفضلة" : "Remove from favorites",
    entryPrice: isArabic ? "سعر الدخول" : "Entry Price",
    reviews: isArabic ? "التقييمات" : "Reviews",
    reviewWord: isArabic ? "تقييم" : "reviews",
    viewDetails: isArabic ? "عرض التفاصيل" : "View Details",
    viewMap: isArabic ? "عرض على الخريطة" : "View Map",
    imageSource: isArabic ? "مصدر الصورة" : "Image source",
  };

  return (
    <article
      data-place-card
      dir={isArabic ? "rtl" : "ltr"}
      className="group flex h-full translate-y-5 flex-col overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white opacity-0 shadow-[0_5px_20px_rgba(24,59,86,0.06)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#F5C3A4] hover:shadow-[0_14px_35px_rgba(24,59,86,0.13)]"
    >
      <div className="relative h-56 overflow-hidden bg-[#E8EDF2]">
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
          aria-label={isFavorite ? labels.removeFavorite : labels.addFavorite}
          className={`absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/95 shadow-lg backdrop-blur-sm transition duration-300 hover:scale-110 ${
            isFavorite
              ? "text-[#F47C36]"
              : "text-[#183B56] hover:text-[#F47C36]"
          }`}
        >
          <Icon
            name="heart"
            className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`}
          />
        </button>

        <span className="absolute start-4 top-4 rounded-full bg-[#F47C36] px-3 py-1.5 text-[11px] font-bold capitalize text-white shadow-md">
          {category || labels.destination}
        </span>

        <div className="absolute bottom-4 start-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#102B40]/75 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
          <Icon name="location" className="h-3.5 w-3.5 text-[#FF9557]" />
          {governorate}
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
        <h2 className="mb-1 text-lg font-extrabold text-[#183B56] transition-colors group-hover:text-[#E66C2E]">
          {name}
        </h2>

        {isArabic && place.nameEn && (
          <p className="mb-2 text-xs font-medium text-[#8996A4]" dir="ltr">
            {place.nameEn}
          </p>
        )}

        {!isArabic && place.nameAr && (
          <p className="mb-2 text-xs font-medium text-[#8996A4]" dir="rtl">
            {place.nameAr}
          </p>
        )}

        {description && (
          <p className="mb-4 line-clamp-2 min-h-10 text-sm leading-6 text-[#6F7E8D]">
            {description}
          </p>
        )}

        <div className="mb-5 mt-auto flex items-center justify-between gap-2 border-t border-[#EDF0F3] pt-4">
          <div>
            <p className="mb-1 text-[11px] font-medium text-[#8996A4]">
              {labels.entryPrice}
            </p>

            <p className="inline-flex items-center gap-1 text-base font-extrabold text-[#E66C2E]">
              <Icon name="price" className="h-4 w-4" />
              EGP {meta.price}
            </p>
          </div>

          <div className="text-end">
            <p className="mb-1 text-[11px] font-medium text-[#8996A4]">
              {labels.reviews}
            </p>

            <p className="text-sm font-bold text-[#183B56]">
              {meta.reviewsCount}{" "}
              <span className="font-normal text-[#8996A4]">
                {labels.reviewWord}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-5 flex w-full flex-row items-center gap-3" dir="ltr">
          <button
            type="button"
            onClick={() => onViewDetails(place.id)}
            className="group relative flex min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-[#F47C36] via-[#FA914C] to-[#E96A27] px-2.5 py-3.5 text-sm font-bold text-white shadow-[0_5px_18px_rgba(244,124,54,0.20)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(244,124,54,0.32)] active:scale-[0.97]"
          >
            <span className="whitespace-nowrap" dir="auto">
              {labels.viewDetails}
            </span>
            <Icon name="arrow" className="h-4 w-4 shrink-0" />
          </button>

          <a
            href={
              place.mapUrl ||
              `https://www.google.com/maps?q=${place.latitude},${place.longitude}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl border border-[#F47C36]/40 bg-white px-2.5 py-3.5 text-sm font-bold text-[#183B56] transition-all duration-300 hover:-translate-y-1 hover:border-[#F47C36] hover:shadow-[0_8px_22px_rgba(244,124,54,0.15)] active:scale-[0.97]"
          >
            <Icon name="map" className="h-5 w-5 shrink-0 text-[#F47C36]" />
            <span className="whitespace-nowrap" dir="auto">
              {labels.viewMap}
            </span>
          </a>
        </div>

        {place.imagePageUrl && (
          <a
            href={place.imagePageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 text-center text-[10px] text-[#8A98A6] underline transition hover:text-[#E66C2E]"
          >
            {labels.imageSource} · {imageSource}
          </a>
        )}
      </div>
    </article>
  );
};
