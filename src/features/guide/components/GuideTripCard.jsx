import {
    CalendarDays,
    Heart,
    MapPin,
    UsersRound,
    ArrowUpRight,
    CheckCircle2,
    Clock3,
    Pencil,
    Trash2,
    Timer,
    Sparkles,
} from 'lucide-react';

// ==========================================
// GUIDE TRIP CARD
// ==========================================

function GuideTripCard({
    trip,
    language = 'en',
    isFavorite = false,
    onToggleFavorite,
    onViewDetails,
    onEdit,
    onDelete,
}) {
    const isArabic = language === 'ar';
    const isCompleted = trip.status === 'completed';

    const title = isArabic
        ? trip.titleAr || trip.title
        : trip.title;

    const location = isArabic
        ? trip.locationAr || trip.location
        : trip.location;

    const description = isArabic
        ? trip.descriptionAr || trip.description
        : trip.description;

    const statusLabel = isCompleted
        ? (isArabic ? 'رحلة مكتملة' : 'Completed')
        : (isArabic ? 'رحلة قادمة' : 'Upcoming');

    const formattedDate = new Intl.DateTimeFormat(
        isArabic ? 'ar-EG' : 'en-US',
        {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        }
    ).format(new Date(`${trip.date}T12:00:00`));

    const durationLabel = isArabic
        ? `${trip.duration} ${trip.duration === 1 ? 'يوم' : 'أيام'}`
        : `${trip.duration} ${trip.duration === 1 ? 'day' : 'days'}`;

    const touristsLabel = isArabic
        ? `${trip.tourists} سائح`
        : `${trip.tourists} ${trip.tourists === 1 ? 'guest' : 'guests'}`;

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <article
            dir={isArabic ? 'rtl' : 'ltr'}
            className="group relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-[0_8px_30px_var(--wasla-shadow)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_45px_var(--wasla-shadow-hover)]"
        >

            {/* IMAGE SECTION */}

            <div className="relative h-56 overflow-hidden sm:h-60">

                <img
                    src={trip.image || '/images/egypt-pyramids.jpg'}
                    alt={
                        isArabic
                            ? trip.imageAltAr || title
                            : trip.imageAlt || title
                    }
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = '/images/egypt-pyramids.jpg';
                    }}
                />

                {/* IMAGE OVERLAY */}

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-slate-950/20" />

                {/* STATUS BADGE */}

                <span
                    className={`absolute start-4 top-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-extrabold shadow-lg backdrop-blur-md ${
                        isCompleted
                            ? 'border-emerald-200/60 bg-emerald-50/95 text-emerald-700'
                            : 'border-orange-200/60 bg-orange-50/95 text-orange-700'
                    }`}
                >
                    {isCompleted ? (
                        <CheckCircle2 size={14} />
                    ) : (
                        <Clock3 size={14} />
                    )}

                    {statusLabel}
                </span>

                {/* FAVORITE BUTTON */}

                <button
                    type="button"
                    onClick={() => onToggleFavorite?.(trip.id)}
                    aria-label={
                        isFavorite
                            ? (isArabic ? 'إزالة من المفضلة' : 'Remove from favorites')
                            : (isArabic ? 'إضافة للمفضلة' : 'Add to favorites')
                    }
                    aria-pressed={isFavorite}
                    className={`absolute end-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/40 bg-slate-950/30 text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-110 hover:bg-white hover:text-rose-500 ${
                        isFavorite ? 'text-rose-400' : ''
                    }`}
                >
                    <Heart
                        size={19}
                        fill={isFavorite ? 'currentColor' : 'none'}
                    />
                </button>

                {/* TRIP IMAGE INFORMATION */}

                <div className="absolute inset-x-5 bottom-5 text-white">

                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-white/90">
                        <MapPin size={14} />
                        {location}
                    </p>

                    <div className="flex items-end justify-between gap-3">

                        <h3 className="min-w-0 text-xl font-extrabold leading-tight drop-shadow-md sm:text-2xl">
                            {title}
                        </h3>

                        <span className="shrink-0 rounded-xl border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                            {durationLabel}
                        </span>

                    </div>

                </div>

            </div>

            {/* CARD BODY */}

            <div className="flex flex-1 flex-col p-5">

                {/* DESCRIPTION */}

                <p className="mb-5 line-clamp-2 min-h-[3rem] text-sm leading-6 text-[var(--wasla-muted)]">
                    {description}
                </p>

                {/* TRIP INFORMATION */}

                <div className="mb-5 grid grid-cols-2 gap-3">

                    {/* DATE */}

                    <div className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface-alt)] p-3">

                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--wasla-primary)]/10 text-[var(--wasla-primary)]">
                            <CalendarDays size={19} />
                        </span>

                        <div className="min-w-0">

                            <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[var(--wasla-muted)]">
                                {isArabic ? 'تاريخ الرحلة' : 'Trip date'}
                            </p>

                            <p className="truncate text-xs font-extrabold text-[var(--wasla-text)]">
                                {formattedDate}
                            </p>

                        </div>

                    </div>

                    {/* TOURISTS */}

                    <div className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface-alt)] p-3">

                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--wasla-accent)]/10 text-[var(--wasla-accent)]">
                            <UsersRound size={19} />
                        </span>

                        <div className="min-w-0">

                            <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[var(--wasla-muted)]">
                                {isArabic ? 'عدد السياح' : 'Tourists'}
                            </p>

                            <p className="truncate text-xs font-extrabold text-[var(--wasla-text)]">
                                {touristsLabel}
                            </p>

                        </div>

                    </div>

                </div>

                {/* EXTRA TRIP HIGHLIGHT */}

                <div className="mb-5 flex items-center justify-between gap-2 rounded-xl bg-[var(--wasla-primary)]/5 px-3 py-2.5">

                    <div className="flex items-center gap-2 text-xs font-semibold text-[var(--wasla-muted)]">
                        <Sparkles
                            size={15}
                            className="text-[var(--wasla-accent)]"
                        />

                        {isArabic ? 'تجربة سياحية مميزة' : 'Special travel experience'}
                    </div>

                    <div className="flex items-center gap-1 text-xs font-bold text-[var(--wasla-primary)]">
                        <Timer size={14} />
                        {durationLabel}
                    </div>

                </div>

                {/* ACTION BUTTONS */}

                <div className="mt-auto space-y-3">

                    {/* VIEW DETAILS */}

                    <button
                        type="button"
                        onClick={() => onViewDetails?.(trip)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--wasla-primary)] px-4 py-3.5 text-sm font-extrabold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--wasla-primary-dark)] hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wasla-accent)] focus-visible:ring-offset-2"
                    >
                        {isArabic ? 'عرض تفاصيل الرحلة' : 'View Trip Details'}

                        <ArrowUpRight
                            size={17}
                            className={isArabic ? 'rotate-[-90deg]' : ''}
                        />
                    </button>

                    {/* EDIT AND DELETE */}

                    {(onEdit || onDelete) && (
                        <div className="grid grid-cols-2 gap-3">

                            {onEdit && (
                                <button
                                    type="button"
                                    onClick={() => onEdit(trip)}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface-alt)] px-3 py-2.5 text-xs font-bold text-[var(--wasla-text)] transition hover:border-[var(--wasla-accent)] hover:text-[var(--wasla-accent)]"
                                >
                                    <Pencil size={15} />
                                    {isArabic ? 'تعديل' : 'Edit'}
                                </button>
                            )}

                            {onDelete && (
                                <button
                                    type="button"
                                    onClick={() => onDelete(trip)}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200/60 bg-rose-50/60 px-3 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                >
                                    <Trash2 size={15} />
                                    {isArabic ? 'حذف' : 'Delete'}
                                </button>
                            )}

                        </div>
                    )}

                </div>

            </div>

        </article>
    );
}

export default GuideTripCard;