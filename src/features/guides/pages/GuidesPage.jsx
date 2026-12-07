import { useState, useEffect, useMemo, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
    Search, SearchX, ArrowRight, ChevronDown, Check,
    MapPin, Globe, ArrowUpDown,
} from 'lucide-react';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import GuideCard from '../components/GuideCard.jsx';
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
  CURRENCIES,
  useCurrency,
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

/**
 * Custom dropdown that replaces the browser's default <select>.
 *
 * options: [{ value, label }]
 * Works with mouse, keyboard (arrows / Home / End / Enter / Space / Esc),
 * closes when you click outside, and follows dark mode + RTL via the --wg-* tokens.
 */
function Select({ value, onChange, options, label, icon: Icon, className = '' }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);
  const listId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const selected = options[selectedIndex];

  // Close when clicking / tapping outside
  useEffect(() => {
    if (!open) return undefined;
    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  // Keep the highlighted option visible inside the scrolling list
  useEffect(() => {
    if (!open || !listRef.current) return;
    listRef.current.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  function openList() {
    setActive(selectedIndex);
    setOpen(true);
  }

  function choose(index) {
    const option = options[index];
    if (option) onChange(option.value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleKeyDown(event) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) openList();
        else setActive((i) => Math.min(i + 1, options.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) openList();
        else setActive((i) => Math.max(i - 1, 0));
        break;
      case 'Home':
        if (open) {
          event.preventDefault();
          setActive(0);
        }
        break;
      case 'End':
        if (open) {
          event.preventDefault();
          setActive(options.length - 1);
        }
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!open) openList();
        else choose(active);
        break;
      case 'Escape':
        if (open) {
          event.preventDefault();
          setOpen(false);
        }
        break;
      case 'Tab':
        setOpen(false);
        break;
      default:
        break;
    }
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className={`wg-focus flex h-12 w-full items-center gap-2 rounded-full border bg-[var(--wg-card)] px-4 text-start text-sm font-medium text-[var(--wg-ink)] transition hover:border-[var(--wg-accent)] ${
          open ? 'border-[var(--wg-accent)]' : 'border-[var(--wg-line)]'
        }`}
      >
        {Icon && <Icon size={16} className="shrink-0 text-[var(--wg-accent)]" />}
        <span className="flex-1 truncate">{selected?.label}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-[var(--wg-muted)] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={label}
          className="wg-pop wg-scroll absolute start-0 top-full z-50 mt-2 max-h-72 min-w-full overflow-auto rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-card)] p-1.5 shadow-[var(--wg-shadow)]"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActive(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  index === active ? 'bg-[var(--wg-chip)]' : ''
                } ${
                  isSelected
                    ? 'font-semibold text-[var(--wg-accent)]'
                    : 'text-[var(--wg-ink)]'
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && <Check size={15} className="shrink-0" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function CurrencyToggle({ value, onChange, label }) {
    return (
        <div
            role="group"
            aria-label={label}
            className="inline-flex h-12 items-center rounded-full border border-[var(--wg-line)] bg-[var(--wg-card)] p-1"
        >
            {CURRENCIES.map((code) => (
                <button
                    key={code}
                    type="button"
                    onClick={() => onChange(code)}
                    aria-pressed={value === code}
                    className={`wg-focus h-full rounded-full px-4 text-sm font-semibold transition ${
                        value === code
                            ? 'bg-[var(--wg-accent)] text-white'
                            : 'text-[var(--wg-muted)] hover:text-[var(--wg-ink)]'
                    }`}
                >
                    {code}
                </button>
            ))}
        </div>
    );
}

function GuidesPage() {
    const { language } = usePreferences();
    const isArabic = language === 'ar';
    const tx = TEXT[language];
    const [currency, setCurrency] = useCurrency();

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
            .map((code) => ({ value: code, label: LANGUAGE_NAMES[language][code] ?? code }))
            .sort((a, b) => a.label.localeCompare(b.label, language));
    }, [guides, language]);

    // Options for the custom dropdowns: [{ value, label }]
    const cityChoices = useMemo(
        () => [{ value: 'all', label: tx.allCities }, ...cities],
        [cities, tx]
    );
    const languageChoices = useMemo(
        () => [{ value: 'all', label: tx.allLanguages }, ...languageOptions],
        [languageOptions, tx]
    );
    const sortChoices = useMemo(
        () => [
            { value: 'rating', label: tx.sortRating },
            { value: 'priceLow', label: tx.sortPriceLow },
            { value: 'priceHigh', label: tx.sortPriceHigh },
            { value: 'experience', label: tx.sortExperience },
        ],
        [tx]
    );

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
                    className="wg-card wg-static relative z-10 mx-auto -mt-10 flex max-w-5xl flex-col gap-3 rounded-[2rem] p-3 sm:flex-row sm:items-center sm:rounded-full"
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
                        options={cityChoices}
                        label={tx.allCities}
                        icon={MapPin}
                        className="sm:w-48"
                    />

                    <Select
                        value={lang}
                        onChange={update(setLang)}
                        options={languageChoices}
                        label={tx.allLanguages}
                        icon={Globe}
                        className="sm:w-48"
                    />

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
                        <CurrencyToggle
                            value={currency}
                            onChange={setCurrency}
                            label={isArabic ? 'العملة' : 'Currency'}
                        />
                        <Select
                            value={sort}
                            onChange={setSort}
                            options={sortChoices}
                            label={tx.sortBy}
                            icon={ArrowUpDown}
                            className="w-52"
                        />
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