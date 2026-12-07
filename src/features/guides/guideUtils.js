import { useEffect, useState } from 'react';

export const LANGUAGE_NAMES = {
    en: {
        ar: 'Arabic', en: 'English', fr: 'French', de: 'German', es: 'Spanish',
        it: 'Italian', ru: 'Russian', zh: 'Chinese', ja: 'Japanese',
        ko: 'Korean', tr: 'Turkish', pl: 'Polish',
    },
    ar: {
        ar: 'العربية', en: 'الإنجليزية', fr: 'الفرنسية', de: 'الألمانية',
        es: 'الإسبانية', it: 'الإيطالية', ru: 'الروسية', zh: 'الصينية',
        ja: 'اليابانية', ko: 'الكورية', tr: 'التركية', pl: 'البولندية',
    },
};

export const TEXT = {
    en: {
        heroTitle1: 'Discover Our',
        heroTitle2: 'Amazing Guides',
        heroSub: 'Explore Egypt with local guides who turn every trip into an unforgettable story.',
        searchPlaceholder: 'Search for a guide...',
        allCities: 'All Cities',
        allLanguages: 'All Languages',
        search: 'Search',
        sortBy: 'Sort by',
        sortRating: 'Top rated',
        sortPriceLow: 'Price: low to high',
        sortPriceHigh: 'Price: high to low',
        sortExperience: 'Most experienced',
        ourGuides: 'Our Guides',
        showing: (shown, total) => `Showing ${shown} of ${total} guides`,
        viewProfile: 'View Profile',
        perDay: '/ day',
        currency: 'EGP',
        years: 'yrs',
        loadMore: 'Show more guides',
        noResultsTitle: 'No guides match your search',
        noResultsText: 'Try another name, city or language.',
        reset: 'Reset filters',
        ctaTitle: "Let's explore Egypt together!",
        ctaButton: 'Book a Tour',
        favorite: 'Save guide',
        unfavorite: 'Remove from saved',
        back: 'All guides',
        bookThisGuide: 'Book This Guide',
        selectDate: 'Select date',
        travelers: (n) => (n === 1 ? '1 Traveler' : `${n} Travelers`),
        bookNow: 'Book Now',
        freeCancellation: 'Free cancellation',
        experience: (n) => `${n}+ Years Experience`,
        verified: 'Verified Guide',
        about: (name) => `About ${name}`,
        languages: 'Languages',
        specialty: 'Specialty',
        moreInCity: (city) => `More guides in ${city}`,
        notFoundTitle: 'Guide not found',
        notFoundText: 'This guide may have been removed or the link is wrong.',
        pickDate: 'Please choose a date first.',
        requestSent: 'Booking request noted',
        requestSentText: (name, date, n, total) =>
            `${name} · ${date} · ${n} traveler${n === 1 ? '' : 's'} · ${total}. (Demo only: bookings are not connected to a server yet.)`,
        reviews: 'reviews',
        loading: 'Loading guides...',
        errorTitle: 'Could not load guides',
        errorText: 'Something went wrong. Please try again.',
        retry: 'Try again',
    },
    ar: {
        heroTitle1: 'اكتشف',
        heroTitle2: 'مرشدينا المميزين',
        heroSub: 'استكشف مصر مع مرشدين محليين يحوّلون كل رحلة إلى حكاية لا تُنسى.',
        searchPlaceholder: 'ابحث عن مرشد...',
        allCities: 'كل المحافظات',
        allLanguages: 'كل اللغات',
        search: 'بحث',
        sortBy: 'الترتيب',
        sortRating: 'الأعلى تقييمًا',
        sortPriceLow: 'السعر: الأقل أولًا',
        sortPriceHigh: 'السعر: الأعلى أولًا',
        sortExperience: 'الأكثر خبرة',
        ourGuides: 'مرشدونا',
        showing: (shown, total) => `عرض ${shown} من ${total} مرشد`,
        viewProfile: 'عرض الملف',
        perDay: 'ج.م / اليوم',
        currency: 'ج.م',
        years: 'سنة',
        loadMore: 'عرض المزيد من المرشدين',
        noResultsTitle: 'مفيش مرشدين مطابقين للبحث',
        noResultsText: 'جرّب اسم أو محافظة أو لغة تانية.',
        reset: 'مسح الفلاتر',
        ctaTitle: 'يلا نكتشف مصر مع بعض!',
        ctaButton: 'احجز رحلة',
        favorite: 'حفظ المرشد',
        unfavorite: 'إزالة من المحفوظات',
        back: 'كل المرشدين',
        bookThisGuide: 'احجز هذا المرشد',
        selectDate: 'اختر التاريخ',
        travelers: (n) => (n === 1 ? 'مسافر واحد' : `${n} مسافرين`),
        bookNow: 'احجز الآن',
        freeCancellation: 'إلغاء مجاني',
        experience: (n) => `${n}+ سنة خبرة`,
        verified: 'مرشد معتمد',
        about: (name) => `نبذة عن ${name}`,
        languages: 'اللغات',
        specialty: 'التخصص',
        moreInCity: (city) => `مرشدون آخرون في ${city}`,
        notFoundTitle: 'المرشد غير موجود',
        notFoundText: 'ممكن يكون المرشد اتشال أو الرابط غلط.',
        pickDate: 'اختر التاريخ الأول.',
        requestSent: 'تم تسجيل طلب الحجز',
        requestSentText: (name, date, n, total) =>
            `${name} · ${date} · ${n} مسافر · ${total}. (نسخة تجريبية: الحجز لسه مش متوصل بسيرفر.)`,
        reviews: 'تقييم',
        loading: 'جاري تحميل المرشدين...',
        errorTitle: 'تعذّر تحميل المرشدين',
        errorText: 'حصلت مشكلة. جرّب تاني.',
        retry: 'حاول مرة أخرى',
    },
};

/** Pick the right field of a guide for the current UI language. */
export function pick(guide, field, isArabic) {
    return isArabic ? guide[`${field}Ar`] : guide[`${field}En`];
}

export function guideName(guide, isArabic) {
    return isArabic ? guide.nameAr : guide.nameEn;
}

export function guideCity(guide, isArabic) {
    return isArabic ? guide.governorate : guide.governorateEn;
}

export function languageNames(guide, lang) {
    return guide.languages.map((code) => LANGUAGE_NAMES[lang][code] ?? code);
}

export function initials(name) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}

const FAV_KEY = 'wasla-favorite-guides';

export function loadFavorites() {
    try {
        const raw = localStorage.getItem(FAV_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function saveFavorites(ids) {
    try {
        localStorage.setItem(FAV_KEY, JSON.stringify(ids));
    } catch {
        // Favorites still work for the current session.
    }
}

// ---------- Guide bookings (shared localStorage) ----------
// Same key and record shape the tourist side (bookingService.js) and the guide
// "Booking Requests" page use, so a booking made from a guide profile shows up there.
//
// A guide booking record:
// { id, itemType: 'guide', itemId, itemName, itemNameAr, userId, touristName,
//   touristCountry, bookingDate: 'YYYY-MM-DD', days, guests, pricePerDay,
//   totalPrice, status: 'Pending', createdAt }
export const BOOKINGS_KEY = 'wasla_bookings';

/** Today as YYYY-MM-DD in the user's local time zone. */
export function todayISO() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
}

function readBookings() {
    try {
        const raw = localStorage.getItem(BOOKINGS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

/** Saves a new guide booking (status Pending) and returns it. */
export function addBooking(data) {
    const booking = {
        id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        itemType: 'guide',
        status: 'Pending',
        createdAt: new Date().toISOString(),
        ...data,
    };

    try {
        localStorage.setItem(BOOKINGS_KEY, JSON.stringify([booking, ...readBookings()]));
    } catch {
        // storage full or blocked: nothing else we can do in a demo
    }

    return booking;
}

/** True if this tourist already has a pending request with this guide on this date. */
export function hasPendingBooking(guideId, date, userId) {
    return readBookings().some(
        (b) =>
            b.itemType === 'guide' &&
            String(b.itemId) === String(guideId) &&
            b.bookingDate === date &&
            String(b.status).toLowerCase() === 'pending' &&
            String(b.userId ?? '') === String(userId ?? '')
    );
}

// ---------- Currency (EGP / USD) ----------
// All prices in the data and in saved bookings are in EGP. USD is only a display
// conversion. USD_RATE is a fixed demo rate (1 USD = USD_RATE EGP); update it when needed.
export const CURRENCIES = ['EGP', 'USD'];
export const USD_RATE = 50;

const CURRENCY_KEY = 'wasla-currency';
const CURRENCY_EVENT = 'wasla-currency-changed';

export function loadCurrency() {
    try {
        const saved = localStorage.getItem(CURRENCY_KEY);
        return CURRENCIES.includes(saved) ? saved : 'EGP';
    } catch {
        return 'EGP';
    }
}

export function saveCurrency(code) {
    try {
        localStorage.setItem(CURRENCY_KEY, code);
    } catch {
        // The choice still works until the page is reloaded.
    }
    window.dispatchEvent(new Event(CURRENCY_EVENT));
}

/** [currency, setCurrency]: every component using it updates together. */
export function useCurrency() {
    const [currency, setCurrency] = useState(loadCurrency);

    useEffect(() => {
        const sync = () => setCurrency(loadCurrency());
        window.addEventListener(CURRENCY_EVENT, sync);
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener(CURRENCY_EVENT, sync);
            window.removeEventListener('storage', sync);
        };
    }, []);

    return [currency, saveCurrency];
}

function toDisplayNumber(egp, currency) {
    const value = Number(egp) || 0;
    if (currency !== 'USD') return value.toLocaleString('en-US');

    const usd = value / USD_RATE;
    return usd.toLocaleString('en-US', {
        minimumFractionDigits: Number.isInteger(usd) ? 0 : 2,
        maximumFractionDigits: 2,
    });
}

/** One string, e.g. "EGP 1,580" / "1,580 ج.م" / "$31.60" / "31.60 دولار". */
export function formatMoney(egp, currency, isArabic) {
    const number = toDisplayNumber(egp, currency);
    if (currency === 'USD') return isArabic ? `${number} دولار` : `$${number}`;
    return isArabic ? `${number} ج.م` : `EGP ${number}`;
}

/** Price per day split in two parts: { amount, unit }. tx = TEXT[language]. */
export function priceLabel(egp, currency, tx, isArabic) {
    const number = toDisplayNumber(egp, currency);

    if (currency === 'USD') {
        return {
            amount: isArabic ? number : `$${number}`,
            unit: isArabic ? 'دولار / اليوم' : tx.perDay,
        };
    }

    return {
        amount: isArabic ? number : `${tx.currency} ${number}`,
        unit: tx.perDay,
    };
}