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

/**
 * Guide bookings stored in localStorage.
 *
 * A booking looks like:
 * {
 *   id, guideId, guideNameEn, guideNameAr,
 *   date: 'YYYY-MM-DD', days, travelers, pricePerDay, total,
 *   status: 'pending' | 'confirmed' | 'rejected',
 *   createdAt: ISO string
 * }
 *
 * "expired" is NOT stored. It is calculated: a booking that is still
 * pending after its date has passed. Use getBookingStatus(booking) everywhere
 * you show a status, so it always stays correct without any extra work.
 */

export const BOOKINGS_KEY = 'wasla-guide-bookings';
const CHANGE_EVENT = 'wasla-guide-bookings-changed';

/** Today as YYYY-MM-DD in the user's local time zone. */
export function todayISO() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
}

export function loadBookings() {
    try {
        const raw = localStorage.getItem(BOOKINGS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveBookings(list) {
    try {
        localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
    } catch {
        // storage full or blocked: nothing else we can do in a demo
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function addBooking(data) {
    const booking = {
        id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        status: 'pending',
        createdAt: new Date().toISOString(),
        ...data,
    };
    saveBookings([booking, ...loadBookings()]);
    return booking;
}

export function updateBookingStatus(id, status) {
    saveBookings(
        loadBookings().map((b) => (b.id === id ? { ...b, status } : b))
    );
}

/** pending -> expired once the booking date is in the past. */
export function getBookingStatus(booking) {
    if (booking.status === 'pending' && booking.date < todayISO()) {
        return 'expired';
    }
    return booking.status;
}

export function hasPendingBooking(guideId, date) {
    return loadBookings().some(
        (b) =>
            b.guideId === guideId &&
            b.date === date &&
            getBookingStatus(b) === 'pending'
    );
}

/** Counts for the stat cards: total / pending / confirmed / rejected / expired. */
export function bookingStats(list) {
    const stats = { total: list.length, pending: 0, confirmed: 0, rejected: 0, expired: 0 };
    list.forEach((b) => {
        const status = getBookingStatus(b);
        if (status in stats && status !== 'total') stats[status] += 1;
    });
    return stats;
}

/**
 * Call `callback` whenever bookings change (same tab or another tab).
 * Returns an unsubscribe function, so it can be returned from useEffect.
 */
export function subscribeToBookings(callback) {
    window.addEventListener(CHANGE_EVENT, callback);
    window.addEventListener('storage', callback);
    return () => {
        window.removeEventListener(CHANGE_EVENT, callback);
        window.removeEventListener('storage', callback);
    };
}