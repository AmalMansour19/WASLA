import '../packages.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Heart,
  Images,
  LoaderCircle,
  MapPin,
  Minus,
  Plus,
  Share2,
  Star,
  Sunrise,
  Sun,
  Sunset,
  X,
  XCircle,
  Zap,
  Users,
  Flame,
} from 'lucide-react';
import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import { createBooking } from '../../bookings/services/bookingService.js';
import {
  placesWithImages,
  packages,
  services,
  daysLabel,
  reviewsLabel,
} from '../packagesShared.jsx';
import PackageCard, { formatPrice } from '../components/PackageCard.jsx';
import { getSavedPackages, togglePackageSaved } from '../packageFavorites.js';

const MAX_TRAVELERS = 10;
const slotIcons = [Sunrise, Sun, Sunset];
const slotLabels = {
  en: ['Morning', 'Afternoon', 'Evening'],
  ar: ['الصباح', 'الظهيرة', 'المساء'],
};

function sized(url, width) {
  if (!url) return '';
  if (!url.startsWith('http')) return url;
  return `${url}${url.includes('?') ? '&' : '?'}width=${width}`;
}

function localDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function PackageDetailsPage() {
  const { id } = useParams();
  const { language } = usePreferences();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const isArabic = language === 'ar';

  const pkg = packages.find((p) => String(p.id) === String(id));

  const [activeImage, setActiveImage] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [openDay, setOpenDay] = useState(1);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  const [date, setDate] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const lock = useRef(false);

  // Reset local state when moving to another package (similar packages)
  useEffect(() => {
    setActiveImage(0);
    setOpenDay(1);
    setDate('');
    setTravelers(2);
    setError('');
    setConfirmed(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [id]);

  useEffect(() => {
    if (pkg) setSaved(getSavedPackages(user?.id).includes(pkg.id));
  }, [pkg, user?.id]);

  // Highlight the section being read in the sticky tabs
  useEffect(() => {
    if (!pkg) return undefined;
    const ids = ['overview', 'itinerary', 'included'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveSection(e.target.id);
        });
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    ids.forEach((s) => {
      const el = document.getElementById(s);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [pkg]);

  // Lightbox keyboard control
  useEffect(() => {
    if (!lightbox) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const gallery = useMemo(() => {
    if (!pkg) return [];
    const list = [];
    if (pkg.image) list.push(pkg.image);
    placesWithImages(pkg.gov, 6).forEach((p) => {
      if (p.imageUrl && !list.includes(p.imageUrl)) list.push(p.imageUrl);
    });
    return list.slice(0, 6);
  }, [pkg]);

  const similar = useMemo(() => {
    if (!pkg) return [];
    return packages
      .filter((p) => p.id !== pkg.id)
      .map((p) => ({
        p,
        score: p.tags.filter((t) => pkg.tags.includes(t)).length * 2 + (p.gov === pkg.gov ? 3 : 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.p);
  }, [pkg]);

  if (!pkg) {
    return (
      <div className="packages-theme flex min-h-[60vh] flex-col items-center justify-center bg-[var(--wasla-background)] px-4 py-24 text-center text-[var(--wasla-text)]">
        <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--wasla-accent-soft)] text-[var(--wasla-accent)]">
          <XCircle size={40} />
        </span>
        <p className="mb-2 text-2xl font-extrabold">
          {isArabic ? 'الباقة غير موجودة' : 'Package not found'}
        </p>
        <p className="mb-6 text-[var(--wasla-muted)]">
          {isArabic ? 'ممكن تكون اتشالت أو الرابط غلط.' : 'It may have been removed, or the link is wrong.'}
        </p>
        <Link
          to="/packages"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--wasla-accent)] px-6 py-3 font-bold text-white transition hover:bg-[var(--wasla-accent-dark)]"
        >
          {isArabic ? 'رجوع للباقات' : 'Back to packages'}
        </Link>
      </div>
    );
  }

  const name = isArabic ? pkg.nameAr : pkg.nameEn;
  const places = isArabic ? pkg.placesAr : pkg.placesEn;
  const location = isArabic ? pkg.locationAr : pkg.locationEn;
  const sep = isArabic ? '، ' : ', ';

  const description = isArabic
    ? `رحلة ${daysLabel(pkg.days, true)} في ${location} تأخذك إلى ${places.slice(0, 3).join(sep)} وغيرها، بتنظيم كامل يتيح لك الاستمتاع بكل لحظة بدون عناء التخطيط.`
    : `A ${daysLabel(pkg.days, false).toLowerCase()} journey through ${location} taking you to ${places.slice(0, 3).join(sep)} and more — fully organised so you can enjoy every moment without the planning.`;

  const itinerary = Array.from({ length: pkg.days }, (_, i) => ({
    day: i + 1,
    items: places.filter((_, idx) => idx % pkg.days === i),
  }));

  const notIncluded = Object.keys(services).filter((k) => !pkg.includes.includes(k));
  const total = pkg.price * travelers;
  const today = new Date();
  const minDate = localDate(today);
  const maxDate = localDate(new Date(today.getFullYear() + 2, today.getMonth(), today.getDate()));

  const scrollTo = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSave = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setSaved(togglePackageSaved(user.id, pkg.id).includes(pkg.id));
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* user cancelled or clipboard blocked */
    }
  };

  const handleBook = () => {
    if (lock.current) return;
    setError('');

    if (!isAuthenticated || !user) {
      navigate('/login');
      return;
    }
    if (!date) {
      setError(isArabic ? 'اختاري تاريخ الرحلة أولاً.' : 'Please choose your travel date first.');
      return;
    }
    if (date < minDate) {
      setError(isArabic ? 'التاريخ لازم يكون اليوم أو بعده.' : 'The date must be today or later.');
      return;
    }

    lock.current = true;
    setSubmitting(true);
    // Short delay so the loading state is visible (bookings are stored locally for now)
    setTimeout(() => {
      try {
        const booking = createBooking({
          userId: user.id,
          itemType: 'package',
          itemId: pkg.id,
          itemName: name,
          itemImage: gallery[0] || '',
          bookingDate: date,
          guests: travelers,
          pricePerPerson: pkg.price,
          totalPrice: total,
          paymentMethod: 'pay_later',
        });
        setConfirmed(booking);
      } catch {
        setError(isArabic ? 'حصلت مشكلة، حاول مرة تانية.' : 'Something went wrong, please try again.');
      } finally {
        setSubmitting(false);
        lock.current = false;
      }
    }, 700);
  };

  const sectionTitle = 'mb-5 text-2xl font-extrabold';
  const card =
    'rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-6 shadow-sm md:p-8';

  const tabs = [
    { key: 'overview', en: 'Overview', ar: 'نظرة عامة' },
    { key: 'itinerary', en: 'Itinerary', ar: 'البرنامج' },
    { key: 'included', en: "What's included", ar: 'المتضمن' },
  ];

  const facts = [
    { icon: CalendarDays, label: isArabic ? 'المدة' : 'Duration', value: daysLabel(pkg.days, isArabic) },
    { icon: MapPin, label: isArabic ? 'الوجهة' : 'Destination', value: location },
    { icon: Flame, label: isArabic ? 'المحطات' : 'Stops', value: places.length },
    { icon: Star, label: isArabic ? 'التقييم' : 'Rating', value: `${pkg.rating} / 5` },
  ];

  return (
    <div className="packages-theme bg-[var(--wasla-background)] pb-28 text-[var(--wasla-text)] lg:pb-16">
      {/* ---------- Hero ---------- */}
      <section className="relative isolate overflow-hidden bg-[var(--wasla-primary-dark)]">
        {gallery[0] && (
          <img
            src={sized(gallery[activeImage] || gallery[0], 1800)}
            alt={name}
            className="absolute inset-0 -z-10 h-full w-full object-cover"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#071727] via-[#102B40]/55 to-[#071727]/50" />

        <div className="mx-auto flex min-h-[420px] max-w-6xl flex-col px-4 pb-10 pt-8 md:min-h-[500px]">
          <div className="flex items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-white/80">
              <Link to="/packages" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 font-bold ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20">
                <ChevronLeft size={16} className="rtl:rotate-180" />
                {isArabic ? 'الباقات' : 'Packages'}
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-bold text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20"
              >
                {copied ? <Check size={16} /> : <Share2 size={16} />}
                <span className="hidden sm:inline">
                  {copied ? (isArabic ? 'تم النسخ' : 'Link copied') : isArabic ? 'مشاركة' : 'Share'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                aria-pressed={saved}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-bold text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20"
              >
                <Heart size={16} className={saved ? 'fill-[var(--wasla-accent)] text-[var(--wasla-accent)]' : ''} />
                <span className="hidden sm:inline">
                  {saved ? (isArabic ? 'محفوظة' : 'Saved') : isArabic ? 'حفظ' : 'Save'}
                </span>
              </button>
            </div>
          </div>

          <div className="mt-auto pt-20 text-white">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {pkg.popular && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--wasla-accent)] px-3 py-1 text-xs font-bold">
                  <Flame size={12} />
                  {isArabic ? 'الأكثر طلباً' : 'Best seller'}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-bold ring-1 ring-white/25 backdrop-blur">
                <MapPin size={12} />
                {location}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-bold ring-1 ring-white/25 backdrop-blur">
                <CalendarDays size={12} />
                {daysLabel(pkg.days, isArabic)}
              </span>
            </div>

            <h1 className="mb-3 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{name}</h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <span className="flex items-center gap-1.5">
                <Star size={17} className="fill-[var(--wasla-accent-light)] text-[var(--wasla-accent-light)]" />
                <b className="text-base">{pkg.rating}</b>
                <span className="text-white/75">
                  ({reviewsLabel(pkg.reviews)} {isArabic ? 'تقييم' : 'reviews'})
                </span>
              </span>
              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightbox(true)}
                  className="inline-flex items-center gap-1.5 text-white/85 underline-offset-4 hover:underline"
                >
                  <Images size={16} />
                  {isArabic ? `عرض ${gallery.length} صور` : `View ${gallery.length} photos`}
                </button>
              )}
            </div>
          </div>

          {gallery.length > 1 && (
            <div className="pk-no-scrollbar mt-6 flex gap-3 overflow-x-auto">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`${isArabic ? 'صورة' : 'Photo'} ${i + 1}`}
                  aria-current={i === activeImage}
                  className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl ring-2 transition md:h-[72px] md:w-28 ${
                    i === activeImage ? 'ring-[var(--wasla-accent)]' : 'opacity-70 ring-transparent hover:opacity-100'
                  }`}
                >
                  <img src={sized(src, 300)} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------- Sticky tabs ---------- */}
      <div className="sticky top-0 z-30 border-b border-[var(--wasla-border)] bg-[var(--wasla-background)]/90 backdrop-blur-xl">
        <div className="pk-no-scrollbar mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => scrollTo(t.key)}
              className={`relative shrink-0 px-5 py-4 text-sm font-bold transition ${
                activeSection === t.key
                  ? 'text-[var(--wasla-accent)]'
                  : 'text-[var(--wasla-muted)] hover:text-[var(--wasla-text)]'
              }`}
            >
              {isArabic ? t.ar : t.en}
              {activeSection === t.key && (
                <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-[var(--wasla-accent)]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Content ---------- */}
      <div className="mx-auto mt-8 grid max-w-6xl gap-8 px-4 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-8">
          {/* Overview */}
          <section id="overview" className="scroll-mt-24">
            <div className={card}>
              <h2 className={sectionTitle}>{isArabic ? 'عن الباقة' : 'About this package'}</h2>
              <p className="mb-7 leading-relaxed text-[var(--wasla-text-secondary)]">{description}</p>

              <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-2xl bg-[var(--wasla-surface-alt)] p-4">
                    <Icon size={18} className="mb-2 text-[var(--wasla-accent)]" />
                    <p className="text-xs text-[var(--wasla-muted)]">{label}</p>
                    <p className="font-extrabold">{value}</p>
                  </div>
                ))}
              </div>

              <h3 className="mb-4 text-lg font-extrabold">
                {isArabic ? 'أبرز المحطات' : 'Trip highlights'}
              </h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {places.map((place) => (
                  <li
                    key={place}
                    className="flex items-center gap-3 rounded-2xl border border-[var(--wasla-border)] px-4 py-3 text-sm font-medium"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--wasla-success-soft)] text-[var(--wasla-success)]">
                      <Check size={15} />
                    </span>
                    {place}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Itinerary */}
          <section id="itinerary" className="scroll-mt-24">
            <div className={card}>
              <h2 className={sectionTitle}>{isArabic ? 'برنامج الرحلة' : 'Day-by-day itinerary'}</h2>

              <ol className="relative space-y-4">
                {itinerary.map((d) => {
                  const open = openDay === d.day;
                  return (
                    <li key={d.day} className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenDay(open ? 0 : d.day)}
                        aria-expanded={open}
                        className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-start transition ${
                          open
                            ? 'border-[var(--wasla-accent)] bg-[var(--wasla-accent-soft)]'
                            : 'border-[var(--wasla-border)] hover:border-[var(--wasla-border-strong)]'
                        }`}
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--wasla-accent)] text-base font-extrabold text-white">
                          {d.day}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-extrabold">
                            {isArabic ? `اليوم ${d.day}` : `Day ${d.day}`}
                          </span>
                          <span className="block truncate text-sm text-[var(--wasla-text-secondary)]">
                            {d.items.length > 0
                              ? d.items.join(sep)
                              : isArabic
                                ? 'وقت حر للاستجمام'
                                : 'Free time to relax'}
                          </span>
                        </span>
                        <ChevronDown
                          size={20}
                          className={`shrink-0 text-[var(--wasla-muted)] transition-transform ${open ? 'rotate-180' : ''}`}
                        />
                      </button>

                      {open && (
                        <ul className="ms-5 mt-3 space-y-3 border-s-2 border-dashed border-[var(--wasla-border-strong)] ps-8">
                          {d.items.length === 0 && (
                            <li className="text-sm text-[var(--wasla-muted)]">
                              {isArabic ? 'يوم مفتوح لاستكشاف المنطقة على راحتك.' : 'An open day to explore at your own pace.'}
                            </li>
                          )}
                          {d.items.map((item, i) => {
                            const Slot = slotIcons[i % 3];
                            return (
                              <li key={item} className="relative rounded-2xl bg-[var(--wasla-surface-alt)] p-4">
                                <span className="absolute -start-[45px] top-4 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--wasla-surface)] bg-[var(--wasla-primary-soft)] text-[var(--wasla-primary)]">
                                  <Slot size={15} />
                                </span>
                                <p className="mb-0.5 text-xs font-bold text-[var(--wasla-accent)]">
                                  {slotLabels[isArabic ? 'ar' : 'en'][i % 3]}
                                </p>
                                <p className="font-bold">{item}</p>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          {/* Included */}
          <section id="included" className="scroll-mt-24">
            <div className={card}>
              <h2 className={sectionTitle}>{isArabic ? 'إيه المتضمن؟' : "What's included"}</h2>

              <div className="grid gap-8 md:grid-cols-2">
                <ul className="space-y-3">
                  {pkg.includes.map((key) => {
                    const Icon = services[key].icon;
                    return (
                      <li key={key} className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--wasla-success-soft)] text-[var(--wasla-success)]">
                          <Icon size={20} />
                        </span>
                        <span className="font-bold">{isArabic ? services[key].ar : services[key].en}</span>
                        <CheckCircle2 size={18} className="ms-auto text-[var(--wasla-success)]" />
                      </li>
                    );
                  })}
                </ul>

                {notIncluded.length > 0 && (
                  <div>
                    <p className="mb-3 text-sm font-bold text-[var(--wasla-muted)]">
                      {isArabic ? 'غير متضمن' : 'Not included'}
                    </p>
                    <ul className="space-y-3">
                      {notIncluded.map((key) => {
                        const Icon = services[key].icon;
                        return (
                          <li key={key} className="flex items-center gap-3 text-[var(--wasla-muted)]">
                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--wasla-surface-alt)]">
                              <Icon size={20} />
                            </span>
                            <span className="font-medium">{isArabic ? services[key].ar : services[key].en}</span>
                            <X size={18} className="ms-auto" />
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* ---------- Booking card ---------- */}
        <aside id="booking" className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-xl shadow-[var(--wasla-shadow)]">
            {confirmed ? (
              <div className="p-7 text-center">
                <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--wasla-success-soft)] text-[var(--wasla-success)]">
                  <CheckCircle2 size={34} />
                </span>
                <h3 className="mb-1 text-xl font-extrabold">
                  {isArabic ? 'تم تأكيد حجزك!' : 'Booking confirmed!'}
                </h3>
                <p className="mb-5 text-sm text-[var(--wasla-text-secondary)]">
                  {isArabic
                    ? `${name} — ${confirmed.guests} ${confirmed.guests === 1 ? 'مسافر' : 'مسافرين'} بتاريخ ${confirmed.bookingDate}`
                    : `${name} — ${confirmed.guests} traveler${confirmed.guests === 1 ? '' : 's'} on ${confirmed.bookingDate}`}
                </p>
                <p className="mb-6 text-2xl font-extrabold text-[var(--wasla-accent)]">
                  {formatPrice(confirmed.totalPrice, isArabic)}
                </p>
                <Link
                  to="/dashboard/tourist/bookings"
                  className="flex items-center justify-center gap-2 rounded-full bg-[var(--wasla-accent)] px-6 py-3 font-bold text-white transition hover:bg-[var(--wasla-accent-dark)]"
                >
                  {isArabic ? 'عرض حجوزاتي' : 'View my bookings'}
                  <ArrowRight size={16} className="rtl:rotate-180" />
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmed(null)}
                  className="mt-3 text-sm font-bold text-[var(--wasla-muted)] hover:text-[var(--wasla-text)]"
                >
                  {isArabic ? 'حجز جديد' : 'Make another booking'}
                </button>
              </div>
            ) : (
              <>
                <div className="bg-gradient-to-br from-[#183B56] to-[#102B40] p-6 text-white">
                  <p className="text-sm text-white/70">{isArabic ? 'يبدأ من / للفرد' : 'From / person'}</p>
                  <p className="text-3xl font-extrabold">{formatPrice(pkg.price, isArabic)}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-white/80">
                    <Star size={14} className="fill-[var(--wasla-accent-light)] text-[var(--wasla-accent-light)]" />
                    {pkg.rating} · {reviewsLabel(pkg.reviews)} {isArabic ? 'تقييم' : 'reviews'}
                  </p>
                </div>

                <div className="space-y-5 p-6">
                  <div>
                    <label htmlFor="pk-date" className="mb-2 flex items-center gap-2 text-sm font-bold">
                      <CalendarDays size={16} className="text-[var(--wasla-accent)]" />
                      {isArabic ? 'تاريخ الرحلة' : 'Travel date'}
                    </label>
                    <input
                      id="pk-date"
                      type="date"
                      min={minDate}
                      max={maxDate}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setError('');
                      }}
                      className="w-full rounded-xl border border-[var(--wasla-border-strong)] bg-[var(--wasla-background)] px-4 py-3 text-[var(--wasla-text)] outline-none transition focus:border-[var(--wasla-accent)] focus:ring-2 focus:ring-[var(--wasla-accent)]/30"
                    />
                  </div>

                  <div>
                    <p className="mb-2 flex items-center gap-2 text-sm font-bold">
                      <Users size={16} className="text-[var(--wasla-accent)]" />
                      {isArabic ? 'عدد المسافرين' : 'Travelers'}
                    </p>
                    <div className="flex items-center justify-between rounded-xl border border-[var(--wasla-border-strong)] bg-[var(--wasla-background)] p-1.5">
                      <button
                        type="button"
                        onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                        disabled={travelers <= 1}
                        aria-label={isArabic ? 'تقليل' : 'Decrease'}
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--wasla-surface-alt)] transition hover:bg-[var(--wasla-accent-soft)] disabled:opacity-40"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="text-lg font-extrabold" aria-live="polite">{travelers}</span>
                      <button
                        type="button"
                        onClick={() => setTravelers((n) => Math.min(MAX_TRAVELERS, n + 1))}
                        disabled={travelers >= MAX_TRAVELERS}
                        aria-label={isArabic ? 'زيادة' : 'Increase'}
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--wasla-surface-alt)] transition hover:bg-[var(--wasla-accent-soft)] disabled:opacity-40"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  <dl className="space-y-2 border-t border-dashed border-[var(--wasla-border)] pt-4 text-sm">
                    <div className="flex justify-between text-[var(--wasla-text-secondary)]">
                      <dt>{formatPrice(pkg.price, isArabic)} × {travelers}</dt>
                      <dd>{formatPrice(total, isArabic)}</dd>
                    </div>
                    <div className="flex justify-between text-lg font-extrabold">
                      <dt>{isArabic ? 'الإجمالي' : 'Total'}</dt>
                      <dd className="text-[var(--wasla-accent)]">{formatPrice(total, isArabic)}</dd>
                    </div>
                  </dl>

                  {error && (
                    <p role="alert" className="rounded-xl bg-[var(--wasla-danger-soft)] px-4 py-3 text-sm font-bold text-[var(--wasla-danger)]">
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleBook}
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--wasla-accent)] px-6 py-3.5 font-bold text-white shadow-lg shadow-[var(--wasla-accent)]/30 transition hover:bg-[var(--wasla-accent-dark)] disabled:opacity-70"
                  >
                    {submitting ? (
                      <LoaderCircle size={18} className="animate-spin" />
                    ) : (
                      <Zap size={18} />
                    )}
                    {isAuthenticated
                      ? isArabic ? 'احجز الآن' : 'Book now'
                      : isArabic ? 'سجّلي الدخول للحجز' : 'Log in to book'}
                  </button>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* ---------- Similar ---------- */}
      <section className="mx-auto mt-16 max-w-6xl px-4">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-extrabold md:text-3xl">
            {isArabic ? 'ممكن يعجبك كمان' : 'You might also like'}
          </h2>
          <Link
            to="/packages"
            className="inline-flex items-center gap-1 text-sm font-bold text-[var(--wasla-accent)] hover:underline"
          >
            {isArabic ? 'عرض الكل' : 'View all'}
            <ChevronRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {similar.map((p, i) => (
            <PackageCard key={p.id} pkg={p} isArabic={isArabic} index={i} compact />
          ))}
        </div>
      </section>

      {/* ---------- Mobile booking bar ---------- */}
      {!confirmed && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-[var(--wasla-border)] bg-[var(--wasla-surface)]/95 px-4 py-3 backdrop-blur-xl lg:hidden">
          <div>
            <p className="text-xs text-[var(--wasla-muted)]">{isArabic ? 'يبدأ من' : 'From'}</p>
            <p className="text-lg font-extrabold">{formatPrice(pkg.price, isArabic)}</p>
          </div>
          <button
            type="button"
            onClick={() => scrollTo('booking')}
            className="rounded-full bg-[var(--wasla-accent)] px-7 py-3 font-bold text-white shadow-lg shadow-[var(--wasla-accent)]/30 transition hover:bg-[var(--wasla-accent-dark)]"
          >
            {isArabic ? 'احجز الآن' : 'Book now'}
          </button>
        </div>
      )}

      {/* ---------- Lightbox ---------- */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={name}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightbox(false)}
        >
          <button
            type="button"
            onClick={() => setLightbox(false)}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="absolute top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 ltr:right-5 rtl:left-5"
          >
            <X size={22} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveImage((i) => (i - 1 + gallery.length) % gallery.length);
            }}
            aria-label={isArabic ? 'السابق' : 'Previous'}
            className="absolute start-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <ChevronLeft size={24} className="rtl:rotate-180" />
          </button>
          <img
            src={sized(gallery[activeImage], 1600)}
            alt={name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveImage((i) => (i + 1) % gallery.length);
            }}
            aria-label={isArabic ? 'التالي' : 'Next'}
            className="absolute end-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <ChevronRight size={24} className="rtl:rotate-180" />
          </button>
          <p className="absolute bottom-5 rounded-full bg-white/10 px-4 py-1.5 text-sm text-white">
            {activeImage + 1} / {gallery.length}
          </p>
        </div>
      )}
    </div>
  );
}

export default PackageDetailsPage;
