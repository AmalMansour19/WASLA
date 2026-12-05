import { useState } from 'react';
import { CalendarDays, Check, CheckCircle2, Clock, MapPin, Users, X, XCircle } from 'lucide-react';

const STATUS = {
    pending: { icon: Clock, color: 'var(--wasla-warning)', bg: 'var(--wasla-warning-soft)' },
    confirmed: { icon: CheckCircle2, color: 'var(--wasla-success)', bg: 'var(--wasla-success-soft)' },
    rejected: { icon: XCircle, color: 'var(--wasla-danger)', bg: 'var(--wasla-danger-soft)' },
};

function StatusBadge({ status, label }) {
    const { icon: Icon, color, bg } = STATUS[status] || STATUS.pending;

    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
            style={{ color, backgroundColor: bg }}
        >
            <Icon size={14} />
            {label}
        </span>
    );
}

function Avatar({ name, image }) {
    const [failed, setFailed] = useState(false);
    const initial = (name || '?').trim().charAt(0).toUpperCase();

    return (
        <div
            className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-3xl font-extrabold text-white"
            style={{ background: 'linear-gradient(135deg, var(--wasla-accent-light), var(--wasla-accent-dark))' }}
        >
            {image && !failed ? (
                <img src={image} alt={name} onError={() => setFailed(true)} className="h-full w-full object-cover" />
            ) : (
                initial
            )}
        </div>
    );
}

function GuideBookingCard({ booking, tx, isArabic, onAccept, onReject }) {
    const isPending = booking.status === 'pending';
    const locale = isArabic ? 'ar-EG' : 'en-GB';

    const date = booking.date
        ? new Date(`${booking.date}T00:00:00`).toLocaleDateString(locale, {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
        : '-';

    const price = new Intl.NumberFormat(isArabic ? 'ar-EG' : 'en-US', {
        style: 'currency',
        currency: 'EGP',
        maximumFractionDigits: 0,
    }).format(booking.price);

    return (
        <article className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
            <Avatar name={booking.tourist} image={booking.touristImage} />

            <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="truncate text-lg font-bold text-[var(--wasla-text)]">{booking.tourist}</h3>

                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--wasla-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                        <Users size={14} /> {tx.guests(booking.guests)}
                    </span>
                    {booking.country && (
                        <span className="inline-flex items-center gap-1.5">
                            <MapPin size={14} /> {booking.country}
                        </span>
                    )}
                </p>

                <p className="flex items-center gap-1.5 text-sm text-[var(--wasla-muted)]">
                    <CalendarDays size={14} /> {date}
                </p>

                {booking.status === 'rejected' && booking.rejectionReason && (
                    <div
                        className="mt-2 rounded-xl p-3 text-sm"
                        style={{ backgroundColor: 'var(--wasla-danger-soft)', color: 'var(--wasla-text-secondary)' }}
                    >
                        <p className="font-semibold" style={{ color: 'var(--wasla-danger)' }}>
                            {tx.rejectionReason}: {booking.rejectionReason[isArabic ? 'ar' : 'en']}
                        </p>
                        {booking.rejectionMessage && <p className="mt-1">{booking.rejectionMessage}</p>}
                    </div>
                )}
            </div>

            <div className="flex flex-col items-start gap-3 sm:items-end">
                <div className="flex items-center gap-3">
                    <StatusBadge status={booking.status} label={tx[booking.status]} />
                    <p className="text-lg font-extrabold text-[var(--wasla-text)]">{price}</p>
                </div>

                {/* Accept / Reject only while the request is pending */}
                {isPending && (
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => onAccept(booking.id)}
                            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                            style={{ backgroundColor: 'var(--wasla-success)' }}
                        >
                            <Check size={15} /> {tx.accept}
                        </button>
                        <button
                            type="button"
                            onClick={() => onReject(booking.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border px-5 py-2 text-sm font-semibold transition hover:opacity-80"
                            style={{ color: 'var(--wasla-danger)', borderColor: 'var(--wasla-danger)' }}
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