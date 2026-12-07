import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, Heart, MapPin, Star, Flame } from 'lucide-react';
import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import {
  CoverImage,
  services,
  daysLabel,
  reviewsLabel,
} from '../packagesShared.jsx';
import { getSavedPackages, togglePackageSaved } from '../packageFavorites.js';
import { useInView } from './Reveal.jsx';

export function formatPrice(price, isArabic) {
  return isArabic ? `${price.toLocaleString('en-US')} جنيه` : `EGP ${price.toLocaleString('en-US')}`;
}

function PackageCard({ pkg, isArabic, index = 0, compact = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(() => getSavedPackages(user?.id).includes(pkg.id));
  const [pop, setPop] = useState(false);
  const [revealRef, inView] = useInView();

  const name = isArabic ? pkg.nameAr : pkg.nameEn;
  const places = isArabic ? pkg.placesAr : pkg.placesEn;

  const handleSave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    const next = togglePackageSaved(user.id, pkg.id);
    setSaved(next.includes(pkg.id));
    setPop(true);
    setTimeout(() => setPop(false), 400);
  };

  return (
    <div
      ref={revealRef}
      className={`pk-scroll h-full ${inView ? 'is-in' : ''}`}
      style={{ '--pk-delay': `${(index % 3) * 90}ms` }}
    >
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] text-[var(--wasla-text)] shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-[var(--wasla-accent)]/40 hover:shadow-2xl hover:shadow-[var(--wasla-shadow-hover)]"
    >
      {/* Image */}
      <Link
        to={`/packages/${pkg.id}`}
        aria-label={name}
        className={`pk-still relative isolate block overflow-hidden bg-gradient-to-br from-[var(--wasla-primary)] to-[var(--wasla-primary-light)] ${
          compact ? 'h-44' : 'h-56'
        }`}
      >
        <CoverImage
          gov={pkg.gov}
          alt={name}
          width={800}
          image={pkg.image}
          credit={pkg.imageCredit}
          showCredit={false}
        />
        <div className="absolute inset-0 z-[1] bg-gradient-to-t from-black/70 via-black/10 to-black/25" />
        {/* hover: the bottom of the image gets slightly richer, nothing moves or zooms */}
        <div className="absolute inset-0 z-[1] bg-gradient-to-t from-[var(--wasla-primary-dark)]/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {pkg.popular && (
          <span className="absolute start-3 top-3 z-[2] inline-flex items-center gap-1 rounded-full bg-[var(--wasla-accent)] px-3 py-1 text-xs font-bold text-white shadow-lg">
            <Flame size={12} />
            {isArabic ? 'الأكثر طلباً' : 'Popular'}
          </span>
        )}

        <span className="absolute bottom-3 start-3 z-[2] inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/25">
          <CalendarDays size={13} />
          {daysLabel(pkg.days, isArabic)}
        </span>

        <span className="absolute bottom-3 end-3 z-[2] inline-flex items-center gap-1 rounded-full bg-black/35 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/25">
          <MapPin size={13} />
          {isArabic ? pkg.locationAr : pkg.locationEn}
        </span>
      </Link>

      <button
        type="button"
        onClick={handleSave}
        aria-pressed={saved}
        aria-label={isArabic ? 'حفظ الباقة' : 'Save package'}
        className="absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg backdrop-blur transition hover:scale-110"
      >
        <Heart
          size={18}
          className={`${pop ? 'pk-pop' : ''} ${
            saved ? 'fill-[var(--wasla-accent)] text-[var(--wasla-accent)]' : 'text-[var(--wasla-primary)]'
          }`}
        />
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center gap-1.5 text-sm">
          <Star size={15} className="fill-[var(--wasla-accent)] text-[var(--wasla-accent)]" />
          <span className="font-extrabold">{pkg.rating}</span>
          <span className="text-[var(--wasla-muted)]">
            ({reviewsLabel(pkg.reviews)} {isArabic ? 'تقييم' : 'reviews'})
          </span>
        </div>

        <h3 className="mb-3 text-lg font-extrabold leading-snug transition-colors group-hover:text-[var(--wasla-accent)]">
          <Link to={`/packages/${pkg.id}`}>{name}</Link>
        </h3>

        {!compact && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {places.slice(0, 3).map((p) => (
              <span
                key={p}
                className="rounded-full bg-[var(--wasla-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--wasla-text-secondary)]"
              >
                {p}
              </span>
            ))}
            {places.length > 3 && (
              <span className="rounded-full bg-[var(--wasla-accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--wasla-accent-dark)]">
                +{places.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="mb-4 flex items-center gap-2">
          {pkg.includes.map((key) => {
            const Icon = services[key].icon;
            return (
              <span
                key={key}
                title={isArabic ? services[key].ar : services[key].en}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--wasla-primary-soft)] text-[var(--wasla-primary)]"
              >
                <Icon size={15} />
              </span>
            );
          })}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-dashed border-[var(--wasla-border)] pt-4">
          <div>
            <p className="text-xs text-[var(--wasla-muted)]">
              {isArabic ? 'يبدأ من / للفرد' : 'From / person'}
            </p>
            <p className="text-xl font-extrabold text-[var(--wasla-text)]">
              {formatPrice(pkg.price, isArabic)}
            </p>
          </div>
          <Link
            to={`/packages/${pkg.id}`}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--wasla-primary)] px-4 py-2.5 text-sm font-bold text-white transition-all duration-300 group-hover:gap-3 group-hover:bg-[var(--wasla-accent)] group-hover:text-white dark:text-[var(--wasla-background)]"
          >
            {isArabic ? 'التفاصيل' : 'Details'}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </article>
    </div>
  );
}

export default PackageCard;
