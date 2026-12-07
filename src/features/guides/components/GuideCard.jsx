import { Link } from 'react-router-dom';
import { ArrowRight, Globe, Heart, MapPin, Star } from 'lucide-react';
import GuidePhoto from './GuidePhoto.jsx';
import {
  TEXT,
  guideCity,
  guideName,
  languageNames,
  priceLabel,
  useCurrency,
} from '../guideUtils.js';

function GuideCard({ guide, language, isFavorite, onToggleFavorite }) {
  const isArabic = language === 'ar';
  const tx = TEXT[language] || TEXT.en;
  const name = guideName(guide, isArabic);
  const city = guideCity(guide, isArabic);
  const langs = languageNames(guide, language);
  const shownLangs = langs.slice(0, 3).join(' • ');
  const extra = langs.length - 3;
  const [currency] = useCurrency();
  const { amount, unit } = priceLabel(guide.pricePerDay, currency, tx, isArabic);

  const targetId = guide.id ?? guide.slug;

  return (
    <article className="wg-card group flex flex-col overflow-hidden rounded-3xl">
      <div className="relative aspect-[4/3] overflow-hidden">
        <GuidePhoto
          guide={guide}
          name={name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite?.(guide.id);
          }}
          aria-pressed={Boolean(isFavorite)}
          aria-label={isFavorite ? tx.unfavorite : tx.favorite}
          className="wg-focus absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--wg-card)]/90 text-[var(--wg-ink)] shadow-sm backdrop-blur transition hover:scale-105"
        >
          <Heart
            size={18}
            className={
              isFavorite
                ? 'fill-[#e8751a] text-[#e8751a]'
                : 'text-[var(--wg-muted)]'
            }
          />
        </button>

        {guide.rating != null && (
          <span className="absolute bottom-3 start-3 inline-flex items-center gap-1 rounded-full bg-[var(--wg-card)]/95 px-2.5 py-1 text-xs font-semibold text-[var(--wg-ink)] shadow-sm backdrop-blur">
            <Star size={13} className="fill-[#f5b301] text-[#f5b301]" />
            {Number(guide.rating).toFixed(1)}
            {guide.reviewsCount != null && (
              <span className="font-normal opacity-80">
                ({guide.reviewsCount})
              </span>
            )}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="flex flex-col gap-2">
          <h3 className="wg-serif line-clamp-1 text-xl font-bold leading-tight text-[var(--wg-ink)]">
            {name}
          </h3>

          {(isArabic
            ? guide.specialtyAr || guide.specialty
            : guide.specialtyEn || guide.specialty) && (
            <p className="line-clamp-1 text-sm text-[var(--wg-muted)]">
              {isArabic
                ? guide.specialtyAr || guide.specialty
                : guide.specialtyEn || guide.specialty}
            </p>
          )}

          {shownLangs && (
            <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--wg-muted)]">
              <Globe size={14} className="shrink-0 text-[var(--wg-accent)]" />
              <span className="line-clamp-1">
                {shownLangs}
                {extra > 0 ? ` +${extra}` : ''}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--wg-muted)]">
            {city && (
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} className="shrink-0 text-[var(--wg-accent)]" />
                {city}
              </span>
            )}
            {guide.experienceYears != null && (
              <span>
                {guide.experienceYears} {tx.years}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-[var(--wg-line)] pt-4">
          <p className="text-base font-bold text-[var(--wg-ink)]">
            {amount}{' '}
            <span className="text-xs font-normal text-[var(--wg-muted)]">
              {unit}
            </span>
          </p>
          <Link
            to={`/guides/${targetId}`}
            className="wg-focus inline-flex items-center gap-1.5 rounded-full bg-[var(--wg-accent)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--wg-accent-d)]"
          >
            {tx.viewProfile}
            <ArrowRight size={15} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default GuideCard;