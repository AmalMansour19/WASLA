import { useState } from "react";

import {
  CalendarDays,
  Users,
  MapPin,
  UserRound,
  Hash,
  Wallet,
  XCircle,
} from "lucide-react";

import BookingStatus from "./BookingStatus";

import placesData from "../../../data/places-with-images.json";
import guidesData from "../../../data/guides/guides.json";

function BookingCard({ booking, onCancel, isArabic }) {
  const [imageError, setImageError] = useState(false);

  const status = String(booking.status || "")
    .trim()
    .toLowerCase();

  const isGuideBooking =
    String(booking.itemType || "").trim().toLowerCase() === "guide";

  const isCancelled = status === "cancelled";
  const isExpired = status === "expired";

  const canCancel =
    !isCancelled && !isExpired && typeof onCancel === "function";

  const selectedItem = isGuideBooking
    ? guidesData.find(
        (guide) => String(guide.id) === String(booking.itemId)
      )
    : placesData.find(
        (place) => String(place.id) === String(booking.itemId)
      );

  const title = isArabic
    ? selectedItem?.nameAr ||
      selectedItem?.name ||
      booking.itemName ||
      "البيانات غير متاحة"
    : selectedItem?.nameEn ||
      selectedItem?.name ||
      booking.itemName ||
      "Data unavailable";

  const image = booking.itemImage || selectedItem?.imageUrl;

  const formatNumber = (value) =>
    new Intl.NumberFormat(
      isArabic ? "ar-EG" : "en-US"
    ).format(Number(value) || 0);

  const formattedDate = booking.createdAt
    ? (() => {
        const date = new Date(booking.createdAt);

        return Number.isNaN(date.getTime())
          ? "-"
          : date.toLocaleDateString(
              isArabic ? "ar-EG" : "en-US",
              {
                year: "numeric",
                month: "short",
                day: "numeric",
              }
            );
      })()
    : "-";

  const formattedPrice = new Intl.NumberFormat(
    isArabic ? "ar-EG" : "en-US",
    {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }
  ).format(Number(booking.totalPrice) || 0);

  return (
    <article
      className={`overflow-hidden rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-sm transition hover:shadow-md ${
        isExpired ? "opacity-90" : ""
      }`}
    >
      <div className="flex flex-col sm:flex-row">
        {/* Main Image */}
        <div className="relative flex h-52 shrink-0 items-center justify-center overflow-hidden bg-[var(--wasla-surface-alt)] sm:h-auto sm:min-h-64 sm:w-52 lg:w-60">
          {image && !imageError ? (
            <img
              src={image}
              alt={title}
              className="h-full w-full object-cover transition duration-300 hover:scale-105"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-[var(--wasla-muted)]">
              {isGuideBooking ? (
                <UserRound size={40} />
              ) : (
                <MapPin size={40} />
              )}

              <span className="text-xs">
                {isArabic
                  ? "الصورة غير متاحة"
                  : "Image unavailable"}
              </span>
            </div>
          )}
        </div>

        {/* Booking Information */}
        <div className="flex min-w-0 flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            {/* Title and Status */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="break-words text-lg font-bold text-[var(--wasla-text)] sm:text-xl">
                  {title}
                </h3>

                <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--wasla-muted)]">
                  {isGuideBooking ? (
                    <UserRound size={14} />
                  ) : (
                    <MapPin size={14} />
                  )}

                  {isArabic
                    ? isGuideBooking
                      ? "حجز مرشد سياحي"
                      : "حجز مكان سياحي"
                    : isGuideBooking
                      ? "Tour Guide Booking"
                      : "Tourist Place Booking"}
                </p>
              </div>

              <BookingStatus
                status={status}
                isArabic={isArabic}
              />
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
              {/* Booking Date */}
              <div className="flex items-start gap-3">
                <CalendarDays
                  size={19}
                  className="mt-0.5 shrink-0 text-[var(--wasla-accent)]"
                />

                <div>
                  <p className="text-xs text-[var(--wasla-muted)]">
                    {isArabic ? "تاريخ الحجز" : "Booking Date"}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[var(--wasla-text)]">
                    {formattedDate}
                  </p>
                </div>
              </div>

              {/* Guests */}
              <div className="flex items-start gap-3">
                <Users
                  size={19}
                  className="mt-0.5 shrink-0 text-[var(--wasla-accent)]"
                />

                <div>
                  <p className="text-xs text-[var(--wasla-muted)]">
                    {isArabic ? "عدد الضيوف" : "Guests"}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[var(--wasla-text)]">
                    {formatNumber(booking.guests)}{" "}
                    {isArabic ? "أشخاص" : "Guests"}
                  </p>
                </div>
              </div>

              {/* Booking Type */}
              <div className="flex items-start gap-3">
                {isGuideBooking ? (
                  <UserRound
                    size={19}
                    className="mt-0.5 shrink-0 text-[var(--wasla-accent)]"
                  />
                ) : (
                  <MapPin
                    size={19}
                    className="mt-0.5 shrink-0 text-[var(--wasla-accent)]"
                  />
                )}

                <div>
                  <p className="text-xs text-[var(--wasla-muted)]">
                    {isArabic ? "نوع الحجز" : "Booking Type"}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[var(--wasla-text)]">
                    {isArabic
                      ? isGuideBooking
                        ? "مرشد سياحي"
                        : "مكان سياحي"
                      : isGuideBooking
                        ? "Tour Guide"
                        : "Tourist Place"}
                  </p>
                </div>
              </div>

              {/* Booking ID */}
              <div className="flex items-start gap-3">
                <Hash
                  size={19}
                  className="mt-0.5 shrink-0 text-[var(--wasla-accent)]"
                />

                <div>
                  <p className="text-xs text-[var(--wasla-muted)]">
                    {isArabic ? "رقم الحجز" : "Booking ID"}
                  </p>

                  <p className="mt-1 break-all text-sm font-semibold text-[var(--wasla-text)]">
                    #{formatNumber(booking.id)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--wasla-border)] pt-4">
            {/* Price */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--wasla-primary-soft)] text-[var(--wasla-primary)]">
                <Wallet
                  size={20}
                  className="text-[var(--wasla-accent)]"
                />
              </div>

              <div>
                <p className="text-xs text-[var(--wasla-muted)]">
                  {isArabic ? "السعر الإجمالي" : "Total Price"}
                </p>

                <p className="text-xl font-extrabold text-[var(--wasla-text)]">
                  {formattedPrice}
                </p>
              </div>
            </div>

            {/* Cancel Button */}
            {canCancel && (
              <button
                type="button"
                onClick={() => onCancel(booking.id)}
                className="flex items-center gap-2 rounded-xl border border-[var(--wasla-danger)]/30 px-4 py-2.5 text-sm font-semibold text-[var(--wasla-danger)] transition hover:bg-[var(--wasla-danger-soft)]"
              >
                <XCircle size={17} />

                {isArabic ? "إلغاء الحجز" : "Cancel Booking"}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default BookingCard;
