import { CalendarDays, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { STATUS_STYLE } from '../bookingsData.js';

function StatCard({ icon: Icon, value, label, tone }) {
    return (
        <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${tone}`}>
                <Icon size={22} />
            </span>
            <div>
                <p className="text-2xl font-bold leading-none">{value}</p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{label}</p>
            </div>
        </div>
    );
}

/** counts = { all, pending, confirmed, rejected }, tx = translated texts from the page */
function GuideStats({ counts, tx }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
                icon={CalendarDays}
                value={counts.all}
                label={tx.total}
                tone="bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300"
            />
            <StatCard icon={Clock} value={counts.pending} label={tx.pendingStat} tone={STATUS_STYLE.pending} />
            <StatCard icon={CheckCircle2} value={counts.confirmed} label={tx.confirmedStat} tone={STATUS_STYLE.confirmed} />
            <StatCard icon={XCircle} value={counts.rejected} label={tx.rejectedStat} tone={STATUS_STYLE.rejected} />
        </div>
    );
}

export default GuideStats;