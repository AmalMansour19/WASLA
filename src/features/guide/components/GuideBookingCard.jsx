import { useState } from 'react';
import {
    CalendarDays,
    Check,
    CheckCircle2,
    Clock,
    Hourglass,
    MapPin,
    Route,
    Timer,
    Users,
    X,
    XCircle,
} from 'lucide-react';

const STATUS = {
    pending: { icon: Clock, color: 'var(--wasla-warning)', bg: 'var(--wasla-warning-soft)' },
    confirmed: { icon: CheckCircle2, color: 'var(--wasla-success)', bg: 'var(--wasla-success-soft)' },
    rejected: { icon: XCircle, color: 'var(--wasla-danger)', bg: 'var(--wasla-danger-soft)' },
    expired: { icon: Hourglass, color: 'var(--wasla-muted)', bg: 'var(--wasla-surface-alt)' },
};

function StatusBadge({ status, label }) {
    const { icon: Icon, color, bg } = STATUS[status] || STATUS.pending;

    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold"
            style={{ color, backgroundColor: bg }}
        >
            <Icon size={14} />
            {label}
        </span>
    );
}

function Avatar({ name, image, ringColor }) {
    const [failed, setFailed] = useState(false);
    const initial = (name || '?').trim().charAt(0).toUpperCase();

    return (
        <div
            className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-2xl font-extrabold text-white"
            style={{
                background: 'linear-gradient(135deg, var(--wasla-accent-light), var(--wasla-accent-dark))',
                boxShadow: `0 0 0 3px var(--wasla-surface), 0 0 0 5px ${ringColor}`,
            }}
        >
            {image && !failed ? (
                <img src={image} alt={name} onError={() => setFailed(true)} className="h-full w-full object-cover" />
            ) : (
                initial
            )}
        </div>
    );
}

function Chip({ icon: Icon, children, accent = false }) {
    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={
                accent
                    ? {
                          color: 'var(--wasla-accent)',
                          backgroundColor: 'color-mix(in srgb, var(--wasla-accent) 14%, transparent)',
                      }
                    : { color: 'var(--wasla-text-secondary)', backgroundColor: 'var(--wasla-surface-alt)' }
            }
        >
            <Icon size={13} />
            {children}
        </span>
    );
}

// Days from today until the trip date (0 = today, negative = passed).
function daysUntil(dateStr) {
    if (!dateStr) return null;
    const start = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(start.getTime())) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((start.getTime() - today.getTime()) / 86400000);
}

function GuideBookingCard({ booking, tx, isArabic, onAccept, onReject }) {
    // Accept / Reject are only available while the request is still pending.
    const isPending = booking.status === 'pending';
    const isExpired = booking.status === 'expired';
    const { color } = STATUS[booking.status] || STATUS.pending;
    const tourist = booking.tourist || tx.touristFallback;
    const trip = booking.trip || (booking.days ? tx.tripDays(booking.days) : '');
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

    const left = daysUntil(booking.date);
    const showCountdown = (isPending || booking.status === 'confirmed') && left !== null && left >= 0;

    return (
        <article
            className={`relative overflow-hidden rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                isExpired ? 'opacity-85' : ''
            }`}
        >
            {/* Status color bar */}
            <span aria-hidden="true" className="absolute inset-y-0 start-0 w-1.5" style={{ backgroundColor: color }} />

            <div className="flex flex-col gap-5 p-5 ps-7 sm:flex-row sm:items-center">
                <Avatar name={tourist} image={booking.touristImage} ringColor={color} />

                <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-extrabold text-[var(--wasla-text)]">{tourist}</h3>

                    {trip && (
                        <p
                            className="mt-0.5 flex items-center gap-1.5 truncate text-sm font-semibold"
                            style={{ color: 'var(--wasla-accent)' }}
                        >
                            <Route size={14} className="shrink-0" />
                            <span className="truncate">{trip}</span>
                        </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                        <Chip icon={CalendarDays}>{date}</Chip>
                        <Chip icon={Users}>{tx.guests(booking.guests)}</Chip>
                        {booking.country && <Chip icon={MapPin}>{booking.country}</Chip>}
                        {showCountdown && (
                            <Chip icon={Timer} accent>
                                {tx.daysLeft(left)}
                            </Chip>
                        )}
                    </div>
                </div>

                <div className="flex flex-col gap-3 sm:min-w-[13rem] sm:items-end sm:border-s sm:border-[var(--wasla-border)] sm:ps-5">
                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2">
                        <p className="text-2xl font-extrabold leading-none text-[var(--wasla-text)]">{price}</p>
                        <StatusBadge status={booking.status} label={tx[booking.status] || booking.status} />
                    </div>

                    {isPending && (
                        <div className="grid grid-cols-2 gap-2 sm:flex">
                            <button
                                type="button"
                                onClick={() => onAccept(booking.id)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                                style={{ backgroundColor: 'var(--wasla-success)' }}
                            >
                                <Check size={15} /> {tx.accept}
                            </button>
                            <button
                                type="button"
                                onClick={() => onReject(booking.id)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-full border px-5 py-2 text-sm font-semibold transition hover:opacity-80"
                                style={{ color: 'var(--wasla-danger)', borderColor: 'var(--wasla-danger)' }}
                            >
                                <X size={15} /> {tx.reject}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {booking.status === 'rejected' && booking.rejectionReason && (
                <div
                    className="px-5 py-3 text-sm ps-7"
                    style={{ backgroundColor: 'var(--wasla-danger-soft)', color: 'var(--wasla-text-secondary)' }}
                >
                    <p className="font-semibold" style={{ color: 'var(--wasla-danger)' }}>
                        {tx.rejectionReason}: {booking.rejectionReason[isArabic ? 'ar' : 'en']}
                    </p>
                    {booking.rejectionMessage && <p className="mt-1">{booking.rejectionMessage}</p>}
                </div>
            )}

            {isExpired && (
                <p
                    className="px-5 py-3 text-sm ps-7"
                    style={{ backgroundColor: 'var(--wasla-surface-alt)', color: 'var(--wasla-muted)' }}
                >
                    {tx.expiredNote}
                </p>
            )}
        </article>
    );
}

export default GuideBookingCard;