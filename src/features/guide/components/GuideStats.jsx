import { CalendarDays, CheckCircle2, Clock, Hourglass, XCircle } from 'lucide-react';

const CARDS = [
    { key: 'all', icon: CalendarDays, text: 'total', desc: 'totalDesc', color: 'var(--wasla-primary-light)', soft: 'var(--wasla-surface-alt)' },
    { key: 'pending', icon: Clock, text: 'pendingStat', desc: 'pendingDesc', color: 'var(--wasla-warning)', soft: 'var(--wasla-warning-soft)' },
    { key: 'confirmed', icon: CheckCircle2, text: 'confirmedStat', desc: 'confirmedDesc', color: 'var(--wasla-success)', soft: 'var(--wasla-success-soft)' },
    { key: 'rejected', icon: XCircle, text: 'rejectedStat', desc: 'rejectedDesc', color: 'var(--wasla-danger)', soft: 'var(--wasla-danger-soft)' },
    { key: 'expired', icon: Hourglass, text: 'expiredStat', desc: 'expiredDesc', color: 'var(--wasla-muted)', soft: 'var(--wasla-surface-alt)' },
];

/** counts = { all, pending, confirmed, rejected, expired }, active = current tab, onSelect(tab) */
function GuideStats({ counts, tx, active, onSelect }) {
    return (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {CARDS.map(({ key, icon: Icon, text, desc, color, soft }) => {
                const isActive = active === key;

                return (
                    <button
                        key={key}
                        type="button"
                        onClick={() => onSelect(key)}
                        aria-pressed={isActive}
                        className="flex flex-col gap-3 rounded-2xl border bg-[var(--wasla-surface)] p-5 text-start shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
                        style={{ borderColor: isActive ? color : 'var(--wasla-border)', borderWidth: isActive ? 2 : 1 }}
                    >
                        <span className="flex items-start justify-between gap-3">
                            <span className="text-xs font-bold uppercase leading-snug tracking-wider text-[var(--wasla-text-secondary)]">
                                {tx[text]}
                            </span>
                            <span
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                                style={{ backgroundColor: soft, color }}
                            >
                                <Icon size={20} />
                            </span>
                        </span>

                        <span className="text-4xl font-extrabold leading-none" style={{ color }}>
                            {counts[key] ?? 0}
                        </span>
                        <span className="text-sm text-[var(--wasla-muted)]">{tx[desc]}</span>
                    </button>
                );
            })}
        </section>
    );
}

export default GuideStats;