
import {
    MapPin,
    CalendarDays,
    Star,
    MessageCircle,
    Pencil,
    Trash2,
    Eye,
    EyeOff,
} from "lucide-react";

export default function AdminPackageCard({
    packageItem,
    language,
    onEdit,
    onDelete,
    onTogglePopular,
}) {
    const isArabic = language === "ar";

    const title = isArabic
        ? packageItem.nameAr
        : packageItem.nameEn;

    const location = isArabic
        ? packageItem.locationAr
        : packageItem.locationEn;

    const image = packageItem.image;

    return (
        <article className="group overflow-hidden rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[var(--wasla-accent)]/50 hover:shadow-xl hover:shadow-[var(--wasla-primary)]/10">

            {/* Image */}
            <div className="relative h-48 overflow-hidden bg-[var(--wasla-surface-alt)]">
                {image ? (
                    <img
                        src={image}
                        alt={title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        onError={(e) => {
                            e.currentTarget.style.display = "none";
                        }}
                    />
                ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-[var(--wasla-primary-soft)] to-[var(--wasla-accent-soft)] text-6xl">
                        🧳
                    </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[var(--wasla-primary-dark)]/45 via-transparent to-transparent" />

                <span
                    className={`absolute start-3 top-3 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold shadow-md ${packageItem.popular
                            ? "bg-[var(--wasla-accent-soft)] text-[var(--wasla-accent-dark)]"
                            : "bg-[var(--wasla-surface)]/95 text-[var(--wasla-primary)]"
                        }`}
                >
                    {packageItem.popular ? (
                        <Star size={13} className="fill-current" />
                    ) : null}
                    {packageItem.popular
                        ? isArabic ? "الأكثر شعبية" : "Popular"
                        : isArabic ? "باقة عادية" : "Standard"}
                </span>

                <button
                    type="button"
                    onClick={() => onTogglePopular(packageItem)}
                    title={
                        packageItem.popular
                            ? isArabic ? "إزالة من الأكثر شعبية" : "Remove from popular"
                            : isArabic ? "إضافة للأكثر شعبية" : "Mark as popular"
                    }
                    className="absolute end-3 top-3 rounded-full bg-[var(--wasla-surface)] p-2.5 text-[var(--wasla-primary)] shadow-md transition hover:bg-[var(--wasla-accent-soft)] hover:text-[var(--wasla-accent)]"
                >
                    {packageItem.popular ? (
                        <EyeOff size={17} />
                    ) : (
                        <Eye size={17} />
                    )}
                </button>
            </div>

            {/* Content */}
            <div className="space-y-4 p-5">
                <div>
                    <h3 className="line-clamp-1 text-lg font-extrabold text-[var(--wasla-primary)]">
                        {title || (isArabic ? "بدون اسم" : "Untitled Package")}
                    </h3>

                    <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-[var(--wasla-muted)]">
                        <MapPin size={16} className="shrink-0 text-[var(--wasla-accent)]" />
                        {location || "—"}
                    </p>
                </div>

                {/* Price & Duration */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[var(--wasla-accent)]/15 bg-[var(--wasla-accent-soft)] p-3">
                        <p className="text-xs font-semibold text-[var(--wasla-accent)]">
                            {isArabic ? "السعر" : "Price"}
                        </p>

                        <p className="mt-1.5 font-extrabold text-[var(--wasla-accent-dark)]">
                            {Number(packageItem.price || 0).toLocaleString(
                                isArabic ? "ar-EG" : "en-US"
                            )}{" "}
                            {isArabic ? "ج.م" : "EGP"}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[var(--wasla-primary)]/10 bg-[var(--wasla-primary-soft)] p-3">
                        <p className="text-xs font-semibold text-[var(--wasla-muted)]">
                            {isArabic ? "المدة" : "Duration"}
                        </p>

                        <p className="mt-1.5 flex items-center gap-1.5 font-extrabold text-[var(--wasla-primary)]">
                            <CalendarDays size={15} />
                            {packageItem.days}{" "}
                            {isArabic ? "أيام" : "Days"}
                        </p>
                    </div>
                </div>

                {/* Rating & Actions */}
                <div className="flex items-center justify-between border-t border-[var(--wasla-border)] pt-4">
                    <div className="flex items-center gap-3 text-sm font-semibold text-[var(--wasla-muted)]">
                        <span className="flex items-center gap-1">
                            <Star
                                size={16}
                                className="fill-[var(--wasla-warning)] text-[var(--wasla-warning)]"
                            />
                            <span className="text-[var(--wasla-text-secondary)]">
                                {packageItem.rating || 0}
                            </span>
                        </span>

                        <span className="flex items-center gap-1">
                            <MessageCircle size={15} className="text-[var(--wasla-primary)]" />
                            {Number(packageItem.reviews || 0).toLocaleString(
                                isArabic ? "ar-EG" : "en-US"
                            )}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => onEdit(packageItem)}
                            title={isArabic ? "تعديل" : "Edit"}
                            className="rounded-xl border border-[var(--wasla-primary)]/15 bg-[var(--wasla-primary-soft)] p-2.5 text-[var(--wasla-primary)] transition hover:border-[var(--wasla-primary)] hover:bg-[var(--wasla-primary)] hover:text-white"
                        >
                            <Pencil size={16} />
                        </button>

                        <button
                            type="button"
                            onClick={() => onDelete(packageItem)}
                            title={isArabic ? "حذف" : "Delete"}
                            className="rounded-xl border border-[var(--wasla-danger)]/15 bg-[var(--wasla-danger-soft)] p-2.5 text-[var(--wasla-danger)] transition hover:border-[var(--wasla-danger)] hover:bg-[var(--wasla-danger)] hover:text-white"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}


