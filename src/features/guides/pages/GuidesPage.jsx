import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, SearchX, ChevronDown, ArrowRight } from 'lucide-react';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import GuideCard from '../components/GuideCard.jsx';
import GuidePhoto from '../components/GuidePhoto.jsx';
import Skyline from '../components/Skyline.jsx';


import {
  TEXT,
  LANGUAGE_NAMES,
  guideCity,
  guideName,
  languageNames,
  loadFavorites,
  pick,
  saveFavorites,
} from '../guideUtils.js';

import { getGuides } from '../services/guidesService.js';
import '../guides.css';
const PAGE_SIZE = 12;

// Put your 7 hero photos in public/images/hero/ named hero-1.jpg ... hero-7.jpg
const HERO_IMAGES = Array.from({ length: 7 }, (_, i) => `/images/hero/hero-${i + 1}.jpg`);

const SORTERS = {
    rating: (a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount,
    priceLow: (a, b) => a.pricePerDay - b.pricePerDay,
    priceHigh: (a, b) => b.pricePerDay - a.pricePerDay,
    experience: (a, b) => b.experienceYears - a.experienceYears,
};

function Select({ value, onChange, label, children, className = '' }) {
    return (
        <label className={`relative block ${className}`}>
            <span className="sr-only">{label}</span>
            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="wg-focus h-12 w-full cursor-pointer appearance-none rounded-full border border-[var(--wg-line)] bg-[var(--wg-card)] ps-4 pe-10 text-sm font-medium text-[var(--wg-ink)]"
            >
                {children}
            </select>
            <ChevronDown
                size={16}
                className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-[var(--wg-muted)]"
            />
        </label>
    );
}

function GuidesPage() {
    const { language } = usePreferences();
    const isArabic = language === 'ar';
    const tx = TEXT[language];

    const [guides, setGuides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    const [query, setQuery] = useState('');
    const [city, setCity] = useState('all');
    const [lang, setLang] = useState('all');
    const [sort, setSort] = useState('rating');
    const [visible, setVisible] = useState(PAGE_SIZE);
    const [favorites, setFavorites] = useState(loadFavorites);
    // Picked once per visit so the hero doesn't flicker on re-render.
    const [heroImage] = useState(
        () => HERO_IMAGES[Math.floor(Math.random() * HERO_IMAGES.length)]
    );

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError(false);

        getGuides()
            .then((data) => active && setGuides(data))
            .catch(() => active && setError(true))
            .finally(() => active && setLoading(false));

        return () => {
            active = false;
        };
    }, [reloadKey]);

    const cities = useMemo(() => {
        const map = new Map();
        guides.forEach((g) => map.set(g.governorateEn, g));
        return [...map.values()]
            .map((g) => ({ value: g.governorateEn, label: guideCity(g, isArabic) }))
            .sort((a, b) => a.label.localeCompare(b.label, language));
    }, [guides, isArabic, language]);

    const languageOptions = useMemo(() => {
        const codes = new Set(guides.flatMap((g) => g.languages));
        return [...codes]
            .map((code) => ({ value: code, label: LANGUAGE_NAMES[language][code]?? code }))
            .sort((a, b) => a.label.localeCompare(b.label, language));
    }, [guides, language]);

    const results = useMemo(() => {
        const q = query.trim().toLowerCase();
        return guides
            .filter((g) => {
                if (city !== 'all' && g.governorateEn !== city) return false;
                if (lang !== 'all' && !g.languages.includes(lang)) return false;
                if (!q) return true;
                return [
                    guideName(g, isArabic),
                    g.nameEn,
                    g.nameAr,
                    pick(g, 'specialty', isArabic),
                    guideCity(g, isArabic),
                ]
                    .join(' ')
                    .toLowerCase()
                    .includes(q);
            })
            .sort(SORTERS[sort]);
    }, [guides, query, city, lang, sort, isArabic]);

    function update(setter) {
        return (value) => {
            setter(value);
            setVisible(PAGE_SIZE);
        };
    }

    function resetFilters() {
        setQuery('');
        setCity('all');
        setLang('all');
        setSort('rating');
        setVisible(PAGE_SIZE);
    }

    function toggleFavorite(id) {
        setFavorites((current) => {
            const next = current.includes(id)
                ? current.filter((x) => x !== id)
                : [...current, id];
            saveFavorites(next);
            return next;
        });
    }

    const shown = results.slice(0, visible);

    return (
        <div className="wg min-h-screen pb-20">
            {/* Hero: random Egypt photo, dark overlay, text on the start side */}
            <section className="px-4 pt-6 sm:px-6">
                <div
                    className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[var(--wg-teal)] bg-cover bg-center px-6 pb-28 pt-16 text-white sm:px-12 sm:pt-20"
                    style={{ backgroundImage: `url(${heroImage})` }}
                >
                    <div className="absolute inset-0 bg-[var(--wg-teal)]/20" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[var(--wg-teal)]/90 via-[var(--wg-teal)]/45 to-transparent rtl:bg-gradient-to-l" />

                    <div className="relative max-w-xl">
                        <h1 className="wg-serif text-4xl font-bold leading-[1.15] sm:text-5xl">
                            {tx.heroTitle1}
                            <br />
                            <span className="text-[var(--wg-accent)]">{tx.heroTitle2}</span>
                        </h1>
                        <p className="mt-4 max-w-md text-base leading-8 text-white/85">
                            {tx.heroSub}
                        </p>
                    </div>
                </div>

                {/* Search bar overlapping the hero */}
                <form
                    role="search"
                    onSubmit={(event) => event.preventDefault()}
                    className="wg-card relative z-10 mx-auto -mt-10 flex max-w-5xl flex-col gap-3 rounded-[2rem] p-3 sm:flex-row sm:items-center sm:rounded-full"
                >
                    <label className="flex h-12 shrink-0 items-center gap-3 rounded-full bg-[var(--wg-chip)] px-5 sm:flex-1">
                        <Search size={18} className="shrink-0 text-[var(--wg-muted)]" />
                        <span className="sr-only">{tx.searchPlaceholder}</span>
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => update(setQuery)(event.target.value)}
                            placeholder={tx.searchPlaceholder}
                            className="wg-focus h-full w-full bg-transparent text-sm text-[var(--wg-ink)] outline-none placeholder:text-[var(--wg-muted)]"
                        />
                    </label>

                    <Select
                        value={city}
                        onChange={update(setCity)}
                        label={tx.allCities}
                        className="sm:w-44"
                    >
                        <option value="all">{tx.allCities}</option>
                        {cities.map((c) => (
                            <option key={c.value} value={c.value}>
                                {c.label}
                            </option>
                        ))}
                    </Select>

                    <Select
                        value={lang}
                        onChange={update(setLang)}
                        label={tx.allLanguages}
                        className="sm:w-44"
                    >
                        <option value="all">{tx.allLanguages}</option>
                        {languageOptions.map((l) => (
                            <option key={l.value} value={l.value}>
                                {l.label}
                            </option>
                        ))}
                    </Select>

                    <button
                        type="submit"
                        className="wg-focus h-12 rounded-full bg-[var(--wg-accent)] px-8 text-sm font-semibold text-white transition hover:bg-[var(--wg-accent-d)]"
                    >
                        {tx.search}
                    </button>
                </form>
            </section>

            {/* Results */}
            <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <h2 className="wg-serif text-3xl font-bold">{tx.ourGuides}</h2>
                        <span className="hidden h-0.5 w-12 bg-[var(--wg-accent)] sm:block" />
                    </div>

                    <div className="flex items-center gap-4">
                        <p className="text-sm text-[var(--wg-muted)]" aria-live="polite">
                            {tx.showing(shown.length, results.length)}
                        </p>
                        <Select
                            value={sort}
                            onChange={setSort}
                            label={tx.sortBy}
                            className="w-48"
                        >
                            <option value="rating">{tx.sortRating}</option>
                            <option value="priceLow">{tx.sortPriceLow}</option>
                            <option value="priceHigh">{tx.sortPriceHigh}</option>
                            <option value="experience">{tx.sortExperience}</option>
                        </Select>
                    </div>
                </div>

                {loading ? (
                    <div
                        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                        role="status"
                        aria-label={tx.loading}
                    >
                        {Array.from({ length: 6 }, (_, i) => (
                            <div
                                key={i}
                                className="wg-card h-96 animate-pulse rounded-3xl"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <div className="wg-card mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl px-6 py-14 text-center">
                        <SearchX size={40} className="text-[var(--wg-accent)]" />
                        <h3 className="wg-serif text-xl font-bold">{tx.errorTitle}</h3>
                        <p className="text-sm text-[var(--wg-muted)]">{tx.errorText}</p>
                        <button
                            type="button"
                            onClick={() => setReloadKey((k) => k + 1)}
                            className="wg-focus mt-2 rounded-full bg-[var(--wg-accent)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--wg-accent-d)]"
                        >
                            {tx.retry}
                        </button>
                    </div>
                ) : results.length === 0 ? (
                    <div className="wg-card mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl px-6 py-14 text-center">
                        <SearchX size={40} className="text-[var(--wg-accent)]" />
                        <h3 className="wg-serif text-xl font-bold">{tx.noResultsTitle}</h3>
                        <p className="text-sm text-[var(--wg-muted)]">{tx.noResultsText}</p>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="wg-focus mt-2 rounded-full bg-[var(--wg-accent)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--wg-accent-d)]"
                        >
                            {tx.reset}
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {shown.map((guide) => (
                                <GuideCard
                                    key={guide.id}
                                    guide={guide}
                                    language={language}
                                    isFavorite={favorites.includes(guide.id)}
                                    onToggleFavorite={toggleFavorite}
                                />
                            ))}
                        </div>

                        {visible < results.length && (
                            <div className="mt-10 flex justify-center">
                                <button
                                    type="button"
                                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                                    className="wg-focus rounded-full border border-[var(--wg-accent)] px-8 py-3 text-sm font-semibold text-[var(--wg-accent)] transition hover:bg-[var(--wg-accent)] hover:text-white"
                                >
                                    {tx.loadMore}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>

            {/* CTA banner */}
            <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
                <div className="relative flex flex-col items-center justify-between gap-4 overflow-hidden rounded-3xl bg-[var(--wg-teal)] px-8 py-7 text-white sm:flex-row">
                    <Skyline className="pointer-events-none absolute inset-y-0 start-0 h-full w-1/2 text-[var(--wg-gold)] opacity-20" />
                    <p className="wg-serif relative text-xl font-bold">{tx.ctaTitle}</p>
                    <Link
                        to="/packages"
                        className="wg-focus relative inline-flex items-center gap-2 rounded-full bg-[var(--wg-accent)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--wg-accent-d)]"
                    >
                        {tx.ctaButton}
                        <ArrowRight size={15} className="rtl:rotate-180" />
                    </Link>
                </div>
            </section>
        </div>
    );
}

export default GuidesPage;
