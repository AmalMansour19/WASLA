import '../packages.css';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Headphones,
  ChevronLeft,
  ChevronRight,
  Star,
  X,
  SlidersHorizontal,
  ShieldCheck,
  BadgeCheck,
  Wallet,
  Compass,
  ArrowRight,
  SearchX,
  MapPin,
  Banknote,
  Clock,
  ArrowDownUp,
} from 'lucide-react';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import {
  CoverImage,
  categories,
  packages,
  daysLabel,
  reviewsLabel,
} from '../packagesShared.jsx';
import PackageCard, { formatPrice } from '../components/PackageCard.jsx';
import FilterSelect from '../components/FilterSelect.jsx';
import Reveal from '../components/Reveal.jsx';
import CountUp from '../components/CountUp.jsx';
 
const PAGE_SIZE = 6;
 
const priceRanges = [
  { key: 'all', en: 'Any', ar: 'الكل', test: () => true },
  { key: 'u1500', en: 'Under EGP 1,500', ar: 'أقل من 1,500 جنيه', test: (p) => p.price < 1500 },
  { key: '1500-3000', en: 'EGP 1,500 – 3,000', ar: 'من 1,500 إلى 3,000 جنيه', test: (p) => p.price >= 1500 && p.price <= 3000 },
  { key: '3000-5000', en: 'EGP 3,000 – 5,000', ar: 'من 3,000 إلى 5,000 جنيه', test: (p) => p.price > 3000 && p.price <= 5000 },
  { key: 'o5000', en: 'Over EGP 5,000', ar: 'أكتر من 5,000 جنيه', test: (p) => p.price > 5000 },
];
 
const durations = [
  { key: 'all', en: 'Any', ar: 'الكل', test: () => true },
  { key: '1', en: '1 Day', ar: 'يوم واحد', test: (p) => p.days === 1 },
  { key: '2-3', en: '2–3 Days', ar: '2 إلى 3 أيام', test: (p) => p.days >= 2 && p.days <= 3 },
  { key: '4+', en: '4+ Days', ar: '4 أيام أو أكتر', test: (p) => p.days >= 4 },
];
 
const sortOptions = [
  { key: 'default', en: 'Recommended', ar: 'الموصى بها' },
  { key: 'priceAsc', en: 'Price: Low to High', ar: 'السعر: الأقل أولاً' },
  { key: 'priceDesc', en: 'Price: High to Low', ar: 'السعر: الأعلى أولاً' },
  { key: 'rating', en: 'Top Rated', ar: 'الأعلى تقييماً' },
];
 
const destinations = [
  { key: 'all', en: 'Any', ar: 'الكل' },
  ...Array.from(new Map(packages.map((p) => [p.gov, p])).values()).map((p) => ({
    key: p.gov,
    en: p.locationEn,
    ar: p.locationAr,
  })),
];
 
function FeaturedPackage({ pkg, isArabic }) {
  const name = isArabic ? pkg.nameAr : pkg.nameEn;
  const places = isArabic ? pkg.placesAr : pkg.placesEn;
 
  return (
    <div className="pk-reveal pk-wave">
    <div className="pk-wave-border shadow-xl shadow-[var(--wasla-shadow-hover)]">
    <article className="pk-still relative grid overflow-hidden rounded-[calc(2rem-2px)] bg-[var(--wasla-primary-dark)] text-white md:grid-cols-5">
      <div className="relative isolate min-h-[240px] md:col-span-3">
        <CoverImage gov={pkg.gov} alt={name} width={1200} image={pkg.image} credit={pkg.imageCredit} showCredit={false} />
        <div className="absolute inset-0 z-[1] bg-gradient-to-t from-black/50 to-transparent md:from-transparent md:to-[var(--wasla-primary-dark)] md:ltr:bg-gradient-to-r md:rtl:bg-gradient-to-l" />
      </div>
 
      <div className="relative flex flex-col justify-center gap-4 p-7 md:col-span-2 md:p-9">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--wasla-accent)] px-3 py-1 text-xs font-bold text-white">
          <Star size={12} className="fill-white" />
          {isArabic ? 'باقة الموسم' : 'Package of the season'}
        </span>
        <h2 className="text-2xl font-extrabold leading-tight md:text-3xl">{name}</h2>
        <p className="text-sm leading-relaxed text-white/75">
          {places.slice(0, 4).join(isArabic ? ' • ' : ' • ')}
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm text-white/85">
          <span className="flex items-center gap-1.5">
            <Star size={15} className="fill-[var(--wasla-accent-light)] text-[var(--wasla-accent-light)]" />
            <b>{pkg.rating}</b> ({reviewsLabel(pkg.reviews)})
          </span>
          <span>{daysLabel(pkg.days, isArabic)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-2xl font-extrabold">{formatPrice(pkg.price, isArabic)}</p>
          <Link
            to={`/packages/${pkg.id}`}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#183B56] transition-all duration-300 hover:gap-3.5 hover:bg-[var(--wasla-accent)] hover:text-white hover:shadow-lg hover:shadow-[var(--wasla-accent)]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wasla-accent-light)]"
          >
            {isArabic ? 'اكتشفها' : 'Explore'}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </article>
    </div>
    </div>
  );
}
 
function PackagesPage() {
  const { language } = usePreferences();
  const isArabic = language === 'ar';
 
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('default');
  const [priceKey, setPriceKey] = useState('all');
  const [durationKey, setDurationKey] = useState('all');
  const [govKey, setGovKey] = useState('all');
  const listTopRef = useRef(null);
 
  const priceRange = priceRanges.find((r) => r.key === priceKey);
  const duration = durations.find((d) => d.key === durationKey);
 
  const filtered = useMemo(() => {
    return packages
      .filter((p) => {
        const q = search.trim().toLowerCase();
        const hay = `${p.nameAr} ${p.nameEn} ${p.locationAr} ${p.locationEn}`.toLowerCase();
        return (
          (!q || hay.includes(q)) &&
          (category === 'all' || p.tags.includes(category)) &&
          priceRange.test(p) &&
          duration.test(p) &&
          (govKey === 'all' || p.gov === govKey)
        );
      })
      .sort((a, b) => {
        if (sort === 'priceAsc') return a.price - b.price;
        if (sort === 'priceDesc') return b.price - a.price;
        if (sort === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [search, category, priceRange, duration, govKey, sort]);
 
  const featured = useMemo(
    () => [...packages].sort((a, b) => b.reviews - a.reviews)[0],
    [],
  );
 
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
 
  // Change page, then bring the top of the list into view
  // (otherwise the shorter last page leaves the user at the footer)
  const goToPage = (n) => {
    setPage(n);
    requestAnimationFrame(() => {
      listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };
 
  const countFor = (key) =>
    key === 'all' ? packages.length : packages.filter((p) => p.tags.includes(key)).length;
 
  const hasFilters =
    search.trim() ||
    category !== 'all' ||
    priceKey !== 'all' ||
    durationKey !== 'all' ||
    govKey !== 'all' ||
    sort !== 'default';
 
  const reset = () => {
    setSearch('');
    setCategory('all');
    setPriceKey('all');
    setDurationKey('all');
    setGovKey('all');
    setSort('default');
    setPage(1);
  };
 
  const activeChips = [
    category !== 'all' && {
      key: 'cat',
      label: (() => {
        const c = categories.find((x) => x.key === category);
        return isArabic ? c.ar : c.en;
      })(),
      clear: () => setCategory('all'),
    },
    priceKey !== 'all' && {
      key: 'price',
      label: isArabic ? priceRange.ar : priceRange.en,
      clear: () => setPriceKey('all'),
    },
    durationKey !== 'all' && {
      key: 'dur',
      label: isArabic ? duration.ar : duration.en,
      clear: () => setDurationKey('all'),
    },
    govKey !== 'all' && {
      key: 'gov',
      label: (() => {
        const g = destinations.find((x) => x.key === govKey);
        return isArabic ? g.ar : g.en;
      })(),
      clear: () => setGovKey('all'),
    },
    search.trim() && { key: 'q', label: `“${search.trim()}”`, clear: () => setSearch('') },
  ].filter(Boolean);
 
  const avgRating = (packages.reduce((s, p) => s + p.rating, 0) / packages.length).toFixed(1);
  const destinationCount = new Set(packages.map((p) => p.gov)).size;
 
  const trust = [
    { icon: BadgeCheck, en: 'Curated by local experts', ar: 'مختارة بعناية من خبراء محليين' },
    { icon: Wallet, en: 'Clear, all-in pricing', ar: 'أسعار واضحة بدون مفاجآت' },
    { icon: ShieldCheck, en: 'Secure booking', ar: 'حجز آمن وسهل' },
    { icon: Compass, en: 'Guided & flexible', ar: 'مرشدين ومرونة في البرنامج' },
  ];
 
  return (
    <div className="packages-theme bg-[var(--wasla-background)] pb-20 text-[var(--wasla-text)]">
      {/* ---------- Hero ---------- */}
      <section className="pk-hero-img relative isolate overflow-hidden bg-[var(--wasla-primary-dark)]">
        <CoverImage gov="giza" alt="Egypt" width={1800} showCredit={false} />
        <div className="absolute inset-0 z-[1] bg-gradient-to-b from-[#071727]/80 via-[#102B40]/60 to-[var(--wasla-background)]" />
        <div className="pk-float pointer-events-none absolute -top-24 h-72 w-72 rounded-full bg-[var(--wasla-accent)]/25 blur-3xl ltr:-right-20 rtl:-left-20" />
        <div className="pk-float-alt pointer-events-none absolute bottom-10 h-64 w-64 rounded-full bg-[#7FB0D1]/20 blur-3xl ltr:left-10 rtl:right-10" />
 
        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-16 md:pb-32 md:pt-24">
          <span className="pk-reveal mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-white ring-1 ring-white/25 backdrop-blur">
            <Compass size={14} className="text-[var(--wasla-accent-light)]" />
            {isArabic ? 'رحلات مصممة لتجربتك' : 'Journeys designed around you'}
          </span>
 
          <h1 className="pk-reveal mb-4 max-w-3xl text-4xl font-extrabold leading-tight text-white md:text-6xl" style={{ animationDelay: '80ms' }}>
            {isArabic ? (
              <>
                باقات سياحية <span className="pk-shimmer">تصنع الذكريات</span>
              </>
            ) : (
              <>
                Tour packages that <span className="pk-shimmer">make memories</span>
              </>
            )}
          </h1>
 
          <p className="pk-reveal mb-8 max-w-xl text-base text-white/85 md:text-lg" style={{ animationDelay: '160ms' }}>
            {isArabic
              ? 'اكتشف مصر مع باقاتنا المختارة بعناية — من الأهرامات إلى شواطئ البحر الأحمر.'
              : 'Discover Egypt with carefully curated packages — from the Pyramids to the Red Sea shores.'}
          </p>
 
          <div
            className="pk-reveal flex max-w-2xl items-center gap-2 rounded-full bg-[var(--wasla-surface)] p-2 shadow-2xl shadow-black/30 ring-1 ring-white/20 transition duration-300 focus-within:ring-2 focus-within:ring-[var(--wasla-accent)]"
            style={{ animationDelay: '240ms' }}
          >
            <Search size={20} className="mx-3 shrink-0 text-[var(--wasla-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={isArabic ? 'ابحث باسم الباقة أو المدينة...' : 'Search by package or city...'}
              aria-label={isArabic ? 'بحث' : 'Search'}
              className="min-w-0 flex-1 bg-transparent py-2 text-[var(--wasla-text)] outline-none placeholder:text-[var(--wasla-muted)]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={isArabic ? 'مسح' : 'Clear'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--wasla-muted)] hover:bg-[var(--wasla-surface-alt)]"
              >
                <X size={16} />
              </button>
            )}
            <span className="hidden shrink-0 rounded-full bg-[var(--wasla-accent)] px-6 py-2.5 text-sm font-bold text-white sm:block">
              {isArabic ? `${filtered.length} باقة` : `${filtered.length} packages`}
            </span>
          </div>
 
          <dl className="pk-reveal mt-10 flex flex-wrap gap-x-10 gap-y-4 text-white" style={{ animationDelay: '320ms' }}>
            {[
              [packages.length, 0, isArabic ? 'باقة مميزة' : 'Packages'],
              [destinationCount, 0, isArabic ? 'وجهة' : 'Destinations'],
              [Number(avgRating), 1, isArabic ? 'متوسط التقييم' : 'Avg. rating'],
            ].map(([n, decimals, label]) => (
              <div key={label}>
                <dt className="text-3xl font-extrabold tabular-nums">
                  <CountUp value={n} decimals={decimals} />
                </dt>
                <dd className="text-sm text-white/70">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
 
      {/* ---------- Featured ---------- */}
      {!hasFilters && (
        <div className="overflow-x-clip">
          <section className="relative z-10 mx-auto -mt-16 max-w-6xl px-4 md:-mt-20">
            <FeaturedPackage pkg={featured} isArabic={isArabic} />
          </section>
        </div>
      )}
 
      {/* ---------- Filters ---------- */}
      <div
        ref={listTopRef}
        className={`mx-auto max-w-6xl scroll-mt-28 px-4 ${hasFilters ? '-mt-10 relative z-10' : 'mt-12'}`}
      >
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">
              {isArabic ? 'كل الباقات' : 'All packages'}
            </h2>
            <p className="mt-1 text-sm text-[var(--wasla-muted)]">
              {isArabic
                ? `${filtered.length} باقة متاحة`
                : `${filtered.length} package${filtered.length === 1 ? '' : 's'} available`}
            </p>
          </div>
        </div>
 
        <div className="pk-no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-2">
          {categories.map((c) => {
            const active = category === c.key;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => {
                  setCategory(c.key);
                  setPage(1);
                }}
                aria-pressed={active}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold transition ${
                  active
                    ? 'border-transparent bg-[var(--wasla-accent)] text-white shadow-lg shadow-[var(--wasla-accent)]/30'
                    : 'border-[var(--wasla-border)] bg-[var(--wasla-surface)] text-[var(--wasla-text)] hover:border-[var(--wasla-accent)] hover:text-[var(--wasla-accent)]'
                }`}
              >
                {isArabic ? c.ar : c.en}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active ? 'bg-white/25' : 'bg-[var(--wasla-surface-alt)] text-[var(--wasla-muted)]'
                  }`}
                >
                  {countFor(c.key)}
                </span>
              </button>
            );
          })}
        </div>
 
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-3 shadow-sm">
          <span className="flex h-11 items-center gap-2 px-2 text-sm font-bold text-[var(--wasla-muted)]">
            <SlidersHorizontal size={16} />
            {isArabic ? 'تصفية' : 'Filters'}
          </span>
 
          <FilterSelect
            icon={MapPin}
            label={isArabic ? 'الوجهة:' : 'Destination:'}
            value={govKey}
            options={destinations.map((o) => ({ key: o.key, label: isArabic ? o.ar : o.en }))}
            onChange={(k) => {
              setGovKey(k);
              setPage(1);
            }}
          />
          <FilterSelect
            icon={Banknote}
            label={isArabic ? 'السعر:' : 'Price:'}
            value={priceKey}
            options={priceRanges.map((o) => ({ key: o.key, label: isArabic ? o.ar : o.en }))}
            onChange={(k) => {
              setPriceKey(k);
              setPage(1);
            }}
          />
          <FilterSelect
            icon={Clock}
            label={isArabic ? 'المدة:' : 'Duration:'}
            value={durationKey}
            options={durations.map((o) => ({ key: o.key, label: isArabic ? o.ar : o.en }))}
            onChange={(k) => {
              setDurationKey(k);
              setPage(1);
            }}
          />
          <div className="ms-auto">
            <FilterSelect
              icon={ArrowDownUp}
              label={isArabic ? 'الترتيب:' : 'Sort:'}
              value={sort}
              defaultKey="default"
              align="end"
              options={sortOptions.map((o) => ({ key: o.key, label: isArabic ? o.ar : o.en }))}
              onChange={(k) => {
                setSort(k);
                setPage(1);
              }}
            />
          </div>
        </div>
 
        {hasFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => {
                  chip.clear();
                  setPage(1);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--wasla-accent-soft)] px-3 py-1 text-xs font-bold text-[var(--wasla-accent-dark)] transition hover:opacity-80"
              >
                {chip.label}
                <X size={13} />
              </button>
            ))}
            <button
              type="button"
              onClick={reset}
              className="text-xs font-bold text-[var(--wasla-muted)] underline-offset-2 hover:text-[var(--wasla-accent)] hover:underline"
            >
              {isArabic ? 'مسح الكل' : 'Clear all'}
            </button>
          </div>
        )}
      </div>
 
      {/* ---------- Cards ---------- */}
      <section className="mx-auto mt-8 grid max-w-6xl gap-7 px-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p, i) => (
          <PackageCard key={`${p.id}-${current}`} pkg={p} isArabic={isArabic} index={i} />
        ))}
 
        {visible.length === 0 && (
          <div className="col-span-full flex flex-col items-center rounded-3xl border border-dashed border-[var(--wasla-border-strong)] bg-[var(--wasla-surface)] px-6 py-16 text-center">
            <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--wasla-accent-soft)] text-[var(--wasla-accent)]">
              <SearchX size={30} />
            </span>
            <p className="text-lg font-extrabold">
              {isArabic ? 'مفيش باقات مطابقة' : 'No packages match'}
            </p>
            <p className="mb-5 mt-1 text-sm text-[var(--wasla-muted)]">
              {isArabic ? 'جرّب تغيّر الفلاتر أو كلمة البحث.' : 'Try changing the filters or the search.'}
            </p>
            <button
              type="button"
              onClick={reset}
              className="rounded-full bg-[var(--wasla-accent)] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--wasla-accent-dark)]"
            >
              {isArabic ? 'مسح الفلاتر' : 'Reset filters'}
            </button>
          </div>
        )}
      </section>
 
      {/* ---------- Pagination ---------- */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-12 flex items-center justify-center gap-2"
        >
          <button
            type="button"
            onClick={() => goToPage(Math.max(1, current - 1))}
            disabled={current === 1}
            aria-label={isArabic ? 'السابق' : 'Previous'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--wasla-border)] bg-[var(--wasla-surface)] transition hover:border-[var(--wasla-accent)] disabled:opacity-40 disabled:hover:border-[var(--wasla-border)]"
          >
            <ChevronLeft size={18} className="rtl:rotate-180" />
          </button>
 
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => goToPage(n)}
              aria-current={n === current ? 'page' : undefined}
              className={`h-10 w-10 rounded-full text-sm font-bold transition ${
                n === current
                  ? 'bg-[var(--wasla-accent)] text-white shadow-lg shadow-[var(--wasla-accent)]/30'
                  : 'border border-[var(--wasla-border)] bg-[var(--wasla-surface)] hover:border-[var(--wasla-accent)]'
              }`}
            >
              {n}
            </button>
          ))}
 
          <button
            type="button"
            onClick={() => goToPage(Math.min(totalPages, current + 1))}
            disabled={current === totalPages}
            aria-label={isArabic ? 'التالي' : 'Next'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--wasla-border)] bg-[var(--wasla-surface)] transition hover:border-[var(--wasla-accent)] disabled:opacity-40 disabled:hover:border-[var(--wasla-border)]"
          >
            <ChevronRight size={18} className="rtl:rotate-180" />
          </button>
        </nav>
      )}
 
      {/* ---------- Why WASLA ---------- */}
      <section className="mx-auto mt-20 max-w-6xl px-4">
        <Reveal>
        <div className="grid gap-4 rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-6 sm:grid-cols-2 lg:grid-cols-4">
          {trust.map(({ icon: Icon, en, ar }) => (
            <div key={en} className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--wasla-accent-soft)] text-[var(--wasla-accent)]">
                <Icon size={22} />
              </span>
              <p className="text-sm font-bold">{isArabic ? ar : en}</p>
            </div>
          ))}
        </div>
        </Reveal>
      </section>
 
      {/* ---------- Need help ---------- */}
      <section className="mx-auto mt-8 max-w-6xl px-4">
        <Reveal delay={120}>
        <div className="relative flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-3xl bg-gradient-to-br from-[#183B56] to-[#102B40] px-7 py-8 text-white">
          <div className="pointer-events-none absolute -bottom-16 h-52 w-52 rounded-full bg-[var(--wasla-accent)]/30 blur-3xl ltr:-right-10 rtl:-left-10" />
          <div className="relative flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
              <Headphones size={26} className="text-[var(--wasla-accent-light)]" />
            </span>
            <div>
              <p className="text-xl font-extrabold">
                {isArabic ? 'مش لاقية الباقة المناسبة؟' : "Can't find the right package?"}
              </p>
              <p className="text-sm text-white/75">
                {isArabic
                  ? 'فريقنا يساعدك تصمم رحلتك الخاصة.'
                  : 'Our team will help you design your own trip.'}
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="relative inline-flex items-center gap-2 rounded-full bg-[var(--wasla-accent)] px-6 py-3 text-sm font-bold text-white transition hover:gap-3 hover:bg-[var(--wasla-accent-dark)]"
          >
            {isArabic ? 'تواصل معنا' : 'Contact us'}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>
        </Reveal>
      </section>
    </div>
  );
}
 
export default PackagesPage;
 
