import { useState } from 'react';
import { CalendarDays, Check, CheckCircle2, Clock, User, X, XCircle } from 'lucide-react';
import { STATUS_STYLE } from '../bookingsData.js';

const STATUS_ICON = { pending: Clock, confirmed: CheckCircle2, rejected: XCircle };

function StatusBadge({ status, label }) {
    const Icon = STATUS_ICON[status];
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[status]}`}>
            <Icon size={14} />
            {label}
        </span>
    );
}

function TourImage({ src, alt }) {
    const [failed, setFailed] = useState(false);
    return (
        <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-orange-200 to-orange-400 sm:w-32">
            {!failed && (
                <img src={src} alt={alt} onError={() => setFailed(true)} className="h-full w-full object-cover" />
            )}
        </div>
    );
}

function GuideBookingCard({ booking, tx, isArabic, onAccept, onReject }) {
    const tour = isArabic ? booking.tourAr : booking.tourEn;
    const isPending = booking.status === 'pending';

    const when = new Date(`${booking.date}T${booking.time}:00`).toLocaleString(
        isArabic ? 'ar-EG' : 'en-GB',
        { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }
    );

    return (
        <article className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
            <TourImage src={booking.image} alt={tour} />

            <div className="min-w-0 flex-1 space-y-1">
                <h3 className="truncate text-lg font-bold">{tour}</h3>
                <p className="flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <User size={14} /> {booking.tourist}
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs dark:bg-white/10">
                        {tx.guests(booking.guests)}
                    </span>
                </p>
                <p className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <CalendarDays size={14} /> {when}
                </p>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="flex flex-col items-start gap-2 sm:items-center">
                    <StatusBadge status={booking.status} label={tx[booking.status]} />
                    <p className="text-lg font-bold">${booking.price}</p>
                </div>

                {/* Accept / Reject only make sense while the request is pending */}
                {isPending && (
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => onAccept(booking.id)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary,#f26a2e)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                        >
                            <Check size={15} /> {tx.accept}
                        </button>
                        <button
                            type="button"
                            onClick={() => onReject(booking.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-50 dark:border-white/20 dark:hover:bg-white/10"
                        >
                            <X size={15} /> {tx.reject}
                        </button>
                    </div>
                )}
            </div>
        </article>
    );
}

export default GuideBookingCard;