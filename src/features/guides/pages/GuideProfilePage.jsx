import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Briefcase, Calendar, CalendarDays, CheckCircle2,
  MapPin, MessageCircle, Minus, Plus, ShieldCheck, Star, Users, Zap,
} from 'lucide-react';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import { getGuideAccountByProfileId } from '../../auth/services/authService.js';
import { getOrCreateConversation } from '../../chat/services/chatService.js';
import GuideCard from '../components/GuideCard.jsx';
import GuidePhoto from '../components/GuidePhoto.jsx';
import {
    TEXT, guideCity, guideName, languageNames,
    loadFavorites, pick, saveFavorites,
    addBooking, hasPendingBooking,
    CURRENCIES, useCurrency, priceLabel, formatMoney,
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

const MAX_DAYS = 30;
const MAX_TRAVELERS = 10;

// Strings that are specific to this card (the shared ones come from TEXT)
const T = {
  en: {
    startDate: 'Start date',
    days: 'Number of days',
    travelers: 'Travelers',
    total: 'Total',
    currencyLabel: 'Currency',
    past: 'The date cannot be in the past.',
    duplicate: 'You already have a pending request with this guide on this date.',
    sentTitle: 'Request sent!',
    sentText: (name) => `${name} will review your request and confirm soon.`,
    guide: 'Guide',
    date: 'Date',
    duration: 'Duration',
    pending: 'Pending',
    status: 'Status',
    another: 'Book another date',
    day: (n) => (n === 1 ? '1 day' : `${n} days`),
  },
  ar: {
    startDate: 'تاريخ البداية',
    days: 'عدد الأيام',
    travelers: 'عدد الأشخاص',
    total: 'الإجمالي',
    currencyLabel: 'العملة',
    past: 'لا يمكن اختيار تاريخ في الماضي.',
    duplicate: 'لديك طلب معلّق مع هذا المرشد في نفس التاريخ.',
    sentTitle: 'تم إرسال الطلب!',
    sentText: (name) => `سيراجع ${name} طلبك ويؤكده قريبًا.`,
    guide: 'المرشد',
    date: 'التاريخ',
    duration: 'المدة',
    pending: 'قيد الانتظار',
    status: 'الحالة',
    another: 'احجز موعدًا آخر',
    day: (n) => (n === 1 ? 'يوم' : n === 2 ? 'يومان' : n <= 10 ? `${n} أيام` : `${n} يومًا`),
  },
};

function Field({ icon: Icon, label, children }) {
  return (
    <div>
      <p className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-[var(--wg-muted)]">
        <Icon size={14} className="text-[var(--wg-accent)]" />
        {label}
      </p>
      {children}
    </div>
  );
}

function Stepper({ value, onChange, min, max, label }) {
  const btn =
    'wg-focus flex h-9 w-9 items-center justify-center rounded-lg text-[var(--wg-ink)] transition hover:bg-[var(--wg-chip)] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent';
  return (
    <div
      role="group"
      aria-label={label}
      className="flex h-12 items-center justify-between rounded-xl border border-[var(--wg-line)] bg-[var(--wg-bg)] px-1.5"
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`- ${label}`}
      >
        <Minus size={16} />
      </button>
      <span className="text-sm font-bold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`+ ${label}`}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}

function BookingCard({ guide, name, language }) {
  const { user } = useAuth();
  const isArabic = language === 'ar';
  const tx = TEXT[language] || TEXT.en;
  const t = T[isArabic ? 'ar' : 'en'];

  const [date, setDate] = useState('');
  const [days, setDays] = useState(1);
  const [travelers, setTravelers] = useState(1);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(null);

  const pricePerDay = Number(guide.pricePerDay) || 0;
  const total = pricePerDay * days;
  const [currency, setCurrency] = useCurrency();
  const money = (n) => formatMoney(n, currency, isArabic);
  const { amount, unit } = priceLabel(guide.pricePerDay, currency, tx, isArabic);

  const errorMessage =
    error === 'date' ? tx.pickDate : error === 'past' ? t.past : error === 'duplicate' ? t.duplicate : '';

  function formatDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString(isArabic ? 'ar-EG' : 'en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  function handleBook(event) {
    event.preventDefault();
    if (!date) return setError('date');
    if (date < today()) return setError('past');
    if (hasPendingBooking(guide.id, date, user?.id)) return setError('duplicate');

    setError('');
    const booking = addBooking({
      itemId: guide.id,
      itemName: guide.nameEn,
      itemNameAr: guide.nameAr,
      userId: user?.id ?? null,
      touristName: user?.name || '',
      touristCountry: user?.country || '',
      bookingDate: date,
      days,
      guests: travelers,
      pricePerDay,
      totalPrice: total,
    });
    setBooked(booking);
  }

  function reset() {
    setBooked(null);
    setDate('');
    setDays(1);
    setTravelers(1);
    setError('');
  }

  return (
    <div className="wg-card wg-static overflow-hidden rounded-3xl">
      {/* Header: price + rating */}
      <div className="bg-gradient-to-br from-[var(--wg-teal)] to-[var(--wg-teal-2)] px-6 py-5 text-white">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-wider text-white/70">
            {tx.bookThisGuide}
          </p>
          <div
            role="group"
            aria-label={t.currencyLabel}
            className="inline-flex rounded-full bg-white/10 p-0.5"
          >
            {CURRENCIES.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                aria-pressed={currency === code}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  currency === code ? 'bg-white text-[#1f2a56]' : 'text-white/70 hover:text-white'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
        <p className="wg-serif mt-1 text-4xl font-bold">
          {amount}
          <span className="text-base font-medium text-white/70"> {unit}</span>
        </p>
        {guide.rating != null && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-white/80">
            <Star size={13} className="fill-[#f5b301] text-[#f5b301]" />
            <span className="font-semibold text-white">{Number(guide.rating).toFixed(1)}</span>
            {guide.reviewsCount != null && (
              <span>
                · {guide.reviewsCount} {tx.reviews}
              </span>
            )}
          </p>
        )}
      </div>

      {booked ? (
        /* Success state */
        <div role="status" className="p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15">
            <CheckCircle2 size={30} className="text-emerald-500" />
          </div>
          <h3 className="wg-serif mt-4 text-xl font-bold">{t.sentTitle}</h3>
          <p className="mt-1 text-sm text-[var(--wg-muted)]">{t.sentText(name)}</p>

          <dl className="mt-5 space-y-2.5 rounded-2xl bg-[var(--wg-chip)] p-4 text-sm">
            {[
              [t.guide, name],
              [t.date, formatDate(booked.bookingDate)],
              [t.duration, t.day(booked.days)],
              [t.travelers, booked.guests],
              [t.total, money(booked.totalPrice)],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3">
                <dt className="text-[var(--wg-muted)]">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-3 border-t border-dashed border-[var(--wg-line)] pt-2.5">
              <dt className="text-[var(--wg-muted)]">{t.status}</dt>
              <dd className="rounded-full bg-amber-500/15 px-3 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                {t.pending}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={reset}
            className="wg-focus mt-5 h-11 w-full rounded-full border border-[var(--wg-accent)] text-sm font-semibold text-[var(--wg-accent)] transition hover:bg-[var(--wg-accent)] hover:text-white"
          >
            {t.another}
          </button>
        </div>
      ) : (
        /* Booking form */
        <form onSubmit={handleBook} noValidate className="space-y-4 p-6">
          <Field icon={Calendar} label={t.startDate}>
            <label
              className={`flex h-12 items-center gap-3 rounded-xl border bg-[var(--wg-bg)] px-4 transition focus-within:border-[var(--wg-accent)] ${
                errorMessage ? 'border-red-500' : 'border-[var(--wg-line)]'
              }`}
            >
              <span className="sr-only">{tx.selectDate}</span>
              <input
                type="date"
                min={today()}
                value={date}
                onClick={(event) => {
                  try {
                    event.currentTarget.showPicker?.();
                  } catch {
                    // some browsers only allow showPicker from a real user gesture
                  }
                }}
                onChange={(event) => {
                  setDate(event.target.value);
                  setError('');
                }}
                className="wg-focus h-full w-full cursor-pointer bg-transparent text-sm text-[var(--wg-ink)] outline-none"
              />
            </label>
            {errorMessage && (
              <p role="alert" className="mt-2 text-xs font-medium text-red-500">
                {errorMessage}
              </p>
            )}
          </Field>

          <Field icon={CalendarDays} label={t.days}>
            <Stepper value={days} onChange={setDays} min={1} max={MAX_DAYS} label={t.days} />
          </Field>

          <Field icon={Users} label={t.travelers}>
            <Stepper
              value={travelers}
              onChange={setTravelers}
              min={1}
              max={MAX_TRAVELERS}
              label={t.travelers}
            />
          </Field>

          {/* Price summary */}
          <div className="space-y-2 border-t border-dashed border-[var(--wg-line)] pt-4 text-sm">
            <div className="flex items-center justify-between text-[var(--wg-muted)]">
              <span>
                {money(pricePerDay)} × {t.day(days)}
              </span>
              <span>{money(total)}</span>
            </div>
            <div className="flex items-center justify-between text-base font-bold">
              <span>{t.total}</span>
              <span className="text-lg text-[var(--wg-accent)]">{money(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="wg-focus flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--wg-accent)] text-sm font-semibold text-white shadow-lg shadow-[var(--wg-accent)]/25 transition hover:bg-[var(--wg-accent-d)]"
          >
            <Zap size={16} />
            {tx.bookNow}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-[var(--wg-muted)]">
            <ShieldCheck size={13} className="text-emerald-500" />
            {tx.freeCancellation}
          </p>
        </form>
      )}
    </div>
  );
}

function GuideProfilePage() {
  const navigate = useNavigate();
    const params = useParams();
    const id = params.id ?? params.guideId ?? params.slug;
  const { language } = usePreferences();
  const { user } = useAuth();
    const isArabic = language === 'ar';
    const tx = TEXT[language];

    const [guide, setGuide] = useState(null);
    const [allGuides, setAllGuides] = useState([]);
    const [loading, setLoading] = useState(true);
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

    // Always open a guide profile from the top of the page
    useEffect(() => {
        window.scrollTo(0, 0);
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

  const linkedGuideAccount = getGuideAccountByProfileId(guide.id);

  const canStartChat =
    user?.role === 'tourist' &&
    linkedGuideAccount &&
    linkedGuideAccount.id !== user.id;
    
  const handleStartChat = () => {
    if (!canStartChat) return;

    const conversation = getOrCreateConversation({
      touristId: user.id,
      guideId: linkedGuideAccount.id,
      guideProfileId: guide.id,
    });

    navigate(
      `/dashboard/tourist/messages?conversationId=${conversation.id}`
    );
  };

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

                        {canStartChat && (
                                        <button
                                          type="button"
                                          onClick={handleStartChat}
                                          className="wg-focus mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--wg-accent)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--wg-accent-d)]"
                                        >
                                          <MessageCircle size={18} />
                                          {isArabic ? 'تواصل مع المرشد' : 'Chat with Guide'}
                                        </button>
                                      )}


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

                    {/* Booking card (key resets the form when you open another guide) */}
                    <aside className="lg:sticky lg:top-24 lg:self-start">
                        <BookingCard
                            key={guide.id}
                            guide={guide}
                            name={name}
                            language={language}
                        />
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