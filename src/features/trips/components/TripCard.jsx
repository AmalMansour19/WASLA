import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  Users,
  MapPin,
  ArrowRight,
  Image as ImageIcon,
  BriefcaseBusiness,
} from "lucide-react";

import BookingStatus from "../../bookings/components/BookingStatus";

import placesData from "../../../data/places-with-images.json";
import guidesData from "../../../data/guides/guides.json";

const GOVERNORATE_TRANSLATIONS = {
  القاهرة: "Cairo",
  الجيزة: "Giza",
  الإسكندرية: "Alexandria",
  الأقصر: "Luxor",
  أسوان: "Aswan",
  "البحر الأحمر": "Red Sea",
  "جنوب سيناء": "South Sinai",
  مطروح: "Matrouh",
  الفيوم: "Fayoum",
  الشرقية: "Sharqia",
  البحيرة: "Beheira",
  الغربية: "Gharbia",
  الدقهلية: "Dakahlia",
  المنوفية: "Monufia",
  القليوبية: "Qalyubia",
  كفرالشيخ: "Kafr El Sheikh",
  "كفر الشيخ": "Kafr El Sheikh",
  دمياط: "Damietta",
  بورسعيد: "Port Said",
  الإسماعيلية: "Ismailia",
  السويس: "Suez",
  بني_سويف: "Beni Suef",
  "بني سويف": "Beni Suef",
  المنيا: "Minya",
  أسيوط: "Assiut",
  سوهاج: "Sohag",
  قنا: "Qena",
  "الوادي الجديد": "New Valley",
};

function TripCard({ trip, isArabic }) {
  const navigate = useNavigate();

  const normalizedStatus = String(trip.status || "")
    .trim()
    .toLowerCase();

  const isExpired = normalizedStatus === "expired";

  const formatNumber = (value) => {
    return new Intl.NumberFormat(
      isArabic ? "ar-EG" : "en-US"
    ).format(Number(value) || 0);
  };

  const isGuideBooking =
    String(trip.itemType || "").trim().toLowerCase() === "guide";

  const selectedItem = isGuideBooking
    ? guidesData.find(
        (guide) => String(guide.id) === String(trip.itemId)
      )
    : placesData.find(
        (place) => String(place.id) === String(trip.itemId)
      );

  const title = isArabic
    ? selectedItem?.nameAr ||
      selectedItem?.name ||
      trip.itemName ||
      "رحلة"
    : selectedItem?.nameEn ||
      selectedItem?.name ||
      trip.itemName ||
      "Trip";

  const governorateValue =
    selectedItem?.governorate || trip.governorate;

  const governorate = governorateValue
    ? isArabic
      ? governorateValue
      : GOVERNORATE_TRANSLATIONS[governorateValue] ||
        governorateValue
    : isArabic
      ? "غير محدد"
      : "Not specified";

  const image = trip.itemImage || selectedItem?.imageUrl;

  const bookingDate = trip.bookingDate
    ? (() => {
        const date = new Date(
          `${trip.bookingDate}T00:00:00`
        );

        return Number.isNaN(date.getTime())
          ? isArabic
            ? "غير محدد"
            : "Not specified"
          : date.toLocaleDateString(
              isArabic ? "ar-EG" : "en-US",
              {
                day: "numeric",
                month: "long",
                year: "numeric",
              }
            );
      })()
    : isArabic
      ? "غير محدد"
      : "Not specified";

  const guestsCount =
    trip.guestsCount ??
    trip.numberOfGuests ??
    trip.guests ??
    1;

  const handleViewDetails = () => {
    if (!trip.itemId) return;

    navigate(
      isGuideBooking
        ? `/guides/${trip.itemId}`
        : `/places/${trip.itemId}`
    );
  };

  return (
    <article
      className={`overflow-hidden rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-sm transition hover:shadow-md ${
        isExpired ? "opacity-90" : ""
      }`}
    >
      <div className="flex flex-col sm:flex-row">
        {/* Image */}
        <div className="relative flex h-52 shrink-0 items-center justify-center overflow-hidden bg-[var(--wasla-surface-alt)] sm:h-auto sm:min-h-64 sm:w-52 lg:w-60">
          {image ? (
            <img
              src={image}
              alt={title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-[var(--wasla-muted)]">
              <ImageIcon size={38} strokeWidth={1.5} />

              <span className="text-xs">
                {isArabic
                  ? "الصورة غير متاحة"
                  : "Image unavailable"}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex min-w-0 flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            {/* Header */}
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="break-words text-lg font-bold text-[var(--wasla-text)] sm:text-xl">
                  {title}
                </h3>

                <div className="mt-2 flex items-center gap-2 text-sm text-[var(--wasla-muted)]">
                  <MapPin
                    size={16}
                    className="shrink-0 text-[var(--wasla-accent)]"
                  />

                  <span>{governorate}</span>
                </div>
              </div>

              <BookingStatus
                status={normalizedStatus}
                isArabic={isArabic}
              />
            </div>

            {/* Trip Details */}
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
              {/* Trip Date */}
              <div className="flex items-start gap-3">
                <CalendarDays
                  size={19}
                  className="mt-0.5 shrink-0 text-[var(--wasla-accent)]"
                />

                <div className="min-w-0">
                  <p className="text-xs text-[var(--wasla-muted)]">
                    {isArabic ? "تاريخ الرحلة" : "Trip Date"}
                  </p>

                  <p className="mt-1 break-words text-sm font-semibold text-[var(--wasla-text)]">
                    {bookingDate}
                  </p>
                </div>
              </div>

              {/* Guests */}
              <div className="flex items-start gap-3">
                <Users
                  size={19}
                  className="mt-0.5 shrink-0 text-[var(--wasla-accent)]"
                />

                <div className="min-w-0">
                  <p className="text-xs text-[var(--wasla-muted)]">
                    {isArabic ? "عدد الأفراد" : "Guests"}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[var(--wasla-text)]">
                    {formatNumber(guestsCount)}
                  </p>
                </div>
              </div>

              {/* Trip Type */}
              <div className="flex items-start gap-3">
                <BriefcaseBusiness
                  size={19}
                  className="mt-0.5 shrink-0 text-[var(--wasla-accent)]"
                />

                <div className="min-w-0">
                  <p className="text-xs text-[var(--wasla-muted)]">
                    {isArabic ? "نوع الرحلة" : "Trip Type"}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[var(--wasla-text)]">
                    {isGuideBooking
                      ? isArabic
                        ? "مرشد سياحي"
                        : "Tour Guide"
                      : isArabic
                        ? "مكان سياحي"
                        : "Tourist Place"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[var(--wasla-border)] pt-4">
            <button
              type="button"
              onClick={handleViewDetails}
              disabled={!trip.itemId}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--wasla-accent)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isArabic ? "عرض التفاصيل" : "View Details"}

              <ArrowRight
                size={17}
                className={isArabic ? "rotate-180" : ""}
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default TripCard;
