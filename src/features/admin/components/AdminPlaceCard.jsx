
import {
    MapPin,
    Pencil,
    Trash2,
    ExternalLink,
    Clock3,
    CheckCircle2,
    AlertCircle,
    CircleHelp,
} from "lucide-react";

const STATUS_CONFIG = {
    approved: {
        label: { ar: "تمت المراجعة", en: "Approved" },
        icon: CheckCircle2,
        className: "bg-green-500/10 text-green-600",
    },
    "needs-review": {
        label: { ar: "يحتاج مراجعة", en: "Needs Review" },
        icon: AlertCircle,
        className: "bg-amber-500/10 text-amber-600",
    },
    "not-reviewed": {
        label: { ar: "لم تتم المراجعة", en: "Not Reviewed" },
        icon: CircleHelp,
        className: "bg-gray-500/10 text-gray-500",
    },
};

function AdminPlaceCard({
    place,
    language = "en",
    onEdit,
    onDelete,
    onStatusChange,
}) {
    const isArabic = language === "ar";
    const status = STATUS_CONFIG[place.reviewStatus] || STATUS_CONFIG["not-reviewed"];
    const StatusIcon = status.icon;

    const placeName = isArabic
        ? place.nameAr || place.nameEn
        : place.nameEn || place.nameAr;

    const description = isArabic
        ? place.descriptionAr || place.descriptionEn
        : place.descriptionEn || place.descriptionAr;

    return (
        <article className="group overflow-hidden rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
            {/* Place Image */}
            <div className="relative h-48 overflow-hidden bg-[var(--wasla-background)]">
                {place.imageUrl ? (
                    <img
                        src={place.imageUrl}
                        alt={placeName}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-[var(--wasla-muted)]">
                        <MapPin size={40} />
                    </div>
                )}

                <span
                    className={`absolute top-3 ${isArabic ? "right-3" : "left-3"} flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}
                >
                    <StatusIcon size={14} />
                    {status.label[language]}
                </span>
            </div>

            {/* Place Details */}
            <div className="p-5">
                <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="line-clamp-1 text-lg font-bold text-[var(--wasla-text)]">
                            {placeName}
                        </h3>

                        <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                            {place.nameEn || place.nameAr}
                        </p>
                    </div>

                    <span className="shrink-0 rounded-lg bg-[var(--wasla-primary)]/10 px-2.5 py-1 text-xs font-medium text-[var(--wasla-primary)]">
                        {place.category?.replaceAll("_", " ")}
                    </span>
                </div>

                <p className="mb-4 line-clamp-2 min-h-10 text-sm leading-6 text-[var(--wasla-muted)]">
                    {description || (isArabic ? "لا يوجد وصف متاح" : "No description available")}
                </p>

                <div className="mb-4 flex items-center gap-2 text-sm text-[var(--wasla-muted)]">
                    <MapPin size={16} className="shrink-0 text-[var(--wasla-primary)]" />
                    <span className="line-clamp-1">
                        {place.governorate || (isArabic ? "غير محدد" : "Not specified")}
                        {place.city ? ` - ${place.city}` : ""}
                    </span>
                </div>

                <div className="mb-4 flex items-center gap-2 text-xs text-[var(--wasla-muted)]">
                    <Clock3 size={14} />
                    <span>
                        {isArabic ? "رقم المكان:" : "Place ID:"} {place.id}
                    </span>
                </div>

                {/* Status Selector */}
                <div className="mb-4">
                    <label className="mb-2 block text-xs font-semibold text-[var(--wasla-muted)]">
                        {isArabic ? "حالة المراجعة" : "Review Status"}
                    </label>

                    <select
                        value={place.reviewStatus || "not-reviewed"}
                        onChange={(event) => onStatusChange?.(place.id, event.target.value)}
                        className="w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-background)] px-3 py-2.5 text-sm text-[var(--wasla-text)] outline-none focus:border-[var(--wasla-primary)]"
                    >
                        <option value="needs-review">
                            {isArabic ? "يحتاج مراجعة" : "Needs Review"}
                        </option>
                        <option value="approved">
                            {isArabic ? "تمت المراجعة" : "Approved"}
                        </option>
                        <option value="not-reviewed">
                            {isArabic ? "لم تتم المراجعة" : "Not Reviewed"}
                        </option>
                    </select>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 border-t border-[var(--wasla-border)] pt-4">
                    <button
                        type="button"
                        onClick={() => onEdit?.(place)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--wasla-primary)] px-3 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                    >
                        <Pencil size={16} />
                        {isArabic ? "تعديل" : "Edit"}
                    </button>

                    {place.mapUrl && (
                        <a
                            href={place.mapUrl}
                            target="_blank"
                            rel="noreferrer"
                            title={isArabic ? "عرض الموقع" : "View Location"}
                            className="flex items-center justify-center rounded-xl border border-[var(--wasla-border)] p-2.5 text-[var(--wasla-muted)] transition hover:bg-[var(--wasla-background)]"
                        >
                            <ExternalLink size={18} />
                        </a>
                    )}

                    <button
                        type="button"
                        onClick={() => onDelete?.(place)}
                        title={isArabic ? "حذف المكان" : "Delete Place"}
                        className="flex items-center justify-center rounded-xl border border-red-500/20 p-2.5 text-red-500 transition hover:bg-red-500/10"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>
        </article>
    );
}

export default AdminPlaceCard;
