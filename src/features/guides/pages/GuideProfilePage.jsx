import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft, Briefcase, Calendar, CheckCircle2,
    ChevronDown, MapPin, ShieldCheck, Star, Users,
} from 'lucide-react';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import GuideCard from '../components/GuideCard.jsx';
import GuidePhoto from '../components/GuidePhoto.jsx';
import {
    TEXT, guideCity, guideName, languageNames,
    loadFavorites, pick, saveFavorites,
} from '../guideUtils.js';
import { getGuideById, getGuides } from '../services/guidesService.js';
import '../guides.css';
function today() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
}

function Chip({ children, icon: Icon }) {
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--wg-chip)] px-3.5 py-1.5 text-sm font-medium">
            {Icon && <Icon size={14} className="text-[var(--wg-accent)]" />}
            {children}
        </span>
    );
}

function GuideProfilePage() {
    const params = useParams();
console.log('PARAMS:', params);
const id = params.id ?? params.guideId ?? params.slug;
    const { language } = usePreferences();
    const isArabic = language === 'ar';
    const tx = TEXT[language];

    const [guide, setGuide] = useState(null);
    const [allGuides, setAllGuides] = useState([]);
    const [loading, setLoading] = useState(true);

    const [date, setDate] = useState('');
    const [travelers, setTravelers] = useState(1);
    const [error, setError] = useState(false);
    const [booked, setBooked] = useState(null);
    const [favorites, setFavorites] = useState(loadFavorites);
useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([getGuideById(id), getGuides()])
        .then(([found, list]) => {
            if (!active) return;
            setGuide(found);
            setAllGuides(list);
        })
        .catch(() => active && setGuide(null))
        .finally(() => active && setLoading(false));

    return () => {
        active = false;
    };
}, [id]);

    const related = useMemo(
        () =>
            guide
                ? allGuides
                      .filter((g) => g.id !== guide.id && g.governorateEn === guide.governorateEn)
                      .sort((a, b) => b.rating - a.rating)
                      .slice(0, 3)
                : [],
        [guide, allGuides]
    );

    function toggleFavorite(guideId) {
        setFavorites((current) => {
            const next = current.includes(guideId)
                ? current.filter((x) => x !== guideId)
                : [...current, guideId];
            saveFavorites(next);
            return next;
        });
    }

    if (loading) {
        return (
            <div
                className="wg flex min-h-[70vh] items-center justify-center px-4"
                role="status"
                aria-label={tx.loading}
            >
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-[var(--wg-line)] border-t-[var(--wg-accent)]" />
            </div>
        );
    }

    if (!guide) {
        return (
            <div className="wg flex min-h-[70vh] items-center justify-center px-4">
                <div className="wg-card max-w-md rounded-3xl px-8 py-12 text-center">
                    <h1 className="wg-serif text-2xl font-bold">{tx.notFoundTitle}</h1>
                    <p className="mt-2 text-sm text-[var(--wg-muted)]">{tx.notFoundText}</p>
                    <Link
                        to="/guides"
                        className="wg-focus mt-6 inline-block rounded-full bg-[var(--wg-accent)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--wg-accent-d)]"
                    >
                        {tx.back}
                    </Link>
                </div>
            </div>
        );
    }

    const name = guideName(guide, isArabic);
    const city = guideCity(guide, isArabic);
    const langs = languageNames(guide, language);

    function handleBook(event) {
        event.preventDefault();
        if (!date) {
            setError(true);
            return;
        }
        setError(false);
        const formatted = new Date(`${date}T00:00:00`).toLocaleDateString(
            isArabic ? 'ar-EG' : 'en-GB',
            { day: 'numeric', month: 'long', year: 'numeric' }
        );
        setBooked({ date: formatted });
    }

    const price = isArabic
        ? `${guide.pricePerDay} ${tx.perDay}`
        : `${tx.currency} ${guide.pricePerDay} ${tx.perDay}`;

    return (
        <div className="wg min-h-screen pb-20 pt-6">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <Link
                    to="/guides"
                    className="wg-focus mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--wg-muted)] hover:text-[var(--wg-accent)]"
                >
                    <ArrowLeft size={16} className="rtl:rotate-180" />
                    {tx.back}
                </Link>

                <div className="grid gap-8 lg:grid-cols-[320px_1fr_340px]">
                    {/* Photo */}
                    <div className="wg-card self-start overflow-hidden rounded-3xl p-2">
                        <GuidePhoto
                            guide={guide}
                            name={name}
                            className="aspect-[4/5] w-full rounded-[1.25rem]"
                        />
                    </div>

                    {/* Details */}
                    <div>
                        <h1 className="wg-serif text-4xl font-bold">{name}</h1>

                        <p className="mt-3 flex items-center gap-2 text-sm">
                            <Star size={18} className="fill-[var(--wg-accent)] text-[var(--wg-accent)]" />
                            <span className="font-bold">{guide.rating.toFixed(1)}</span>
                            <span className="text-[var(--wg-muted)]">
                                ({guide.reviewsCount} {tx.reviews})
                            </span>
                        </p>

                        <div className="mt-5 flex flex-wrap gap-2">
                            {langs.map((l) => (
                                <Chip key={l}>{l}</Chip>
                            ))}
                            <Chip icon={MapPin}>{city}</Chip>
                        </div>

                        <p className="mt-6 max-w-2xl leading-8 text-[var(--wg-muted)]">
                            {pick(guide, 'bio', isArabic)}
                        </p>

                        <ul className="mt-6 space-y-3 text-sm font-medium">
                            <li className="flex items-center gap-3">
                                <Briefcase size={18} className="text-[var(--wg-accent)]" />
                                {tx.experience(guide.experienceYears)}
                            </li>
                            <li className="flex items-center gap-3">
                                <MapPin size={18} className="text-[var(--wg-accent)]" />
                                {city}
                            </li>
                            <li className="flex items-center gap-3">
                                <ShieldCheck size={18} className="text-[var(--wg-accent)]" />
                                {tx.verified}
                            </li>
                        </ul>

                        <div className="mt-10 grid gap-8 md:grid-cols-[1fr_auto]">
                            <section>
                                <h2 className="wg-serif mb-3 flex items-center gap-3 text-2xl font-bold">
                                    {tx.about(name.split(' ')[0])}
                                    <span className="h-0.5 w-10 bg-[var(--wg-accent)]" />
                                </h2>
                                <p className="leading-8 text-[var(--wg-muted)]">
                                    {tx.specialty}: {pick(guide, 'specialty', isArabic)}
                                </p>
                            </section>

                            <section>
                                <h2 className="wg-serif mb-3 flex items-center gap-3 text-2xl font-bold">
                                    {tx.languages}
                                    <span className="h-0.5 w-10 bg-[var(--wg-accent)]" />
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {langs.map((l) => (
                                        <Chip key={l}>{l}</Chip>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>

                    {/* Booking card */}
                    <aside className="lg:sticky lg:top-24 lg:self-start">
                        <form onSubmit={handleBook} className="wg-card rounded-3xl p-6" noValidate>
                            <h2 className="wg-serif text-xl font-bold">{tx.bookThisGuide}</h2>
                            <p className="wg-serif mt-2 text-4xl font-bold text-[var(--wg-accent)]">
                                {isArabic ? guide.pricePerDay : `${tx.currency} ${guide.pricePerDay}`}
                                <span className="text-base font-medium text-[var(--wg-muted)]">
                                    {' '}
                                    {tx.perDay}
                                </span>
                            </p>

                            <label className="mt-5 flex h-12 items-center gap-3 rounded-xl border border-[var(--wg-line)] bg-[var(--wg-bg)] px-4">
                                <Calendar size={18} className="shrink-0 text-[var(--wg-muted)]" />
                                <span className="sr-only">{tx.selectDate}</span>
                                <input
                                    type="date"
                                    min={today()}
                                    value={date}
                                    onChange={(event) => {
                                        setDate(event.target.value);
                                        setError(false);
                                        setBooked(null);
                                    }}
                                    className="wg-focus h-full w-full bg-transparent text-sm text-[var(--wg-ink)] outline-none"
                                />
                            </label>
                            {error && (
                                <p role="alert" className="mt-2 text-xs font-medium text-red-500">
                                    {tx.pickDate}
                                </p>
                            )}

                            <label className="relative mt-3 flex h-12 items-center gap-3 rounded-xl border border-[var(--wg-line)] bg-[var(--wg-bg)] px-4">
                                <Users size={18} className="shrink-0 text-[var(--wg-muted)]" />
                                <select
                                    value={travelers}
                                    onChange={(event) => {
                                        setTravelers(Number(event.target.value));
                                        setBooked(null);
                                    }}
                                    className="wg-focus h-full w-full cursor-pointer appearance-none bg-transparent pe-6 text-sm text-[var(--wg-ink)] outline-none"
                                >
                                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                                        <option key={n} value={n}>
                                            {tx.travelers(n)}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown
                                    size={16}
                                    className="pointer-events-none absolute end-4 text-[var(--wg-muted)]"
                                />
                            </label>

                            <button
                                type="submit"
                                className="wg-focus mt-5 h-12 w-full rounded-full bg-[var(--wg-accent)] text-sm font-semibold text-white transition hover:bg-[var(--wg-accent-d)]"
                            >
                                {tx.bookNow}
                            </button>
                            <p className="mt-3 text-center text-xs text-[var(--wg-muted)]">
                                {tx.freeCancellation}
                            </p>

                            {booked && (
                                <div
                                    role="status"
                                    className="mt-4 flex gap-3 rounded-xl bg-[var(--wg-chip)] p-4 text-sm"
                                >
                                    <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[var(--wg-accent)]" />
                                    <div>
                                        <p className="font-semibold">{tx.requestSent}</p>
                                        <p className="mt-1 text-xs leading-6 text-[var(--wg-muted)]">
                                            {tx.requestSentText(name, booked.date, travelers, price)}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </form>
                    </aside>
                </div>

                {related.length > 0 && (
                    <section className="mt-16">
                        <h2 className="wg-serif mb-6 flex items-center gap-3 text-2xl font-bold">
                            {tx.moreInCity(city)}
                            <span className="h-0.5 w-10 bg-[var(--wg-accent)]" />
                        </h2>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {related.map((g) => (
                                <GuideCard
                                    key={g.id}
                                    guide={g}
                                    language={language}
                                    isFavorite={favorites.includes(g.id)}
                                    onToggleFavorite={toggleFavorite}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}

export default GuideProfilePage;
