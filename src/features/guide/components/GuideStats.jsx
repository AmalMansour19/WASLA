import { CalendarDays, CheckCircle2, Clock, XCircle } from 'lucide-react';

const CARDS = [
    { key: 'all', icon: CalendarDays, text: 'total', color: 'var(--wasla-primary-light)', soft: 'var(--wasla-surface-alt)' },
    { key: 'pending', icon: Clock, text: 'pendingStat', color: 'var(--wasla-warning)', soft: 'var(--wasla-warning-soft)' },
    { key: 'confirmed', icon: CheckCircle2, text: 'confirmedStat', color: 'var(--wasla-success)', soft: 'var(--wasla-success-soft)' },
    { key: 'rejected', icon: XCircle, text: 'rejectedStat', color: 'var(--wasla-danger)', soft: 'var(--wasla-danger-soft)' },
];

/** counts = { all, pending, confirmed, rejected }, active = current tab, onSelect(tab) */
function GuideStats({ counts, tx, active, onSelect }) {
    return (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {CARDS.map(({ key, icon: Icon, text, color, soft }) => {
                const isActive = active === key;

                return (
                    <button
                        key={key}
                        type="button"
                        onClick={() => onSelect(key)}
                        aria-pressed={isActive}
                        className="flex items-center gap-4 rounded-2xl border bg-[var(--wasla-surface)] p-5 text-start shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
                        style={{ borderColor: isActive ? color : 'var(--wasla-border)' }}
                    >
                        <span
                            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full"
                            style={{ backgroundColor: soft, color }}
                        >
                            <Icon size={26} />
                        </span>
                        <span>
                            <span className="block text-3xl font-extrabold leading-none" style={{ color }}>
                                {counts[key]}
                            </span>
                            <span className="mt-1 block text-sm text-[var(--wasla-muted)]">{tx[text]}</span>
                        </span>
                    </button>
                );
            })}
        </section>
    );
}

export default GuideStats;