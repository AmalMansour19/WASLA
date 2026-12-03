import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import {
    ArrowLeft,
    ArrowRight,
    CalendarCheck,
    Camera,
    Check,
    ChevronLeft,
    ChevronRight,
    Clock,
    Compass,
    ExternalLink,
    Globe,
    Heart,
    Images,
    Landmark,
    Lock,
    MapPin,
    MapPinOff,
    Navigation,
    Share2,
    Ticket,
    X,
} from 'lucide-react';

import placesData from "../../../data/places-with-images.json";
import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

// The project has no booking page yet. Change this path once the booking step exists.
const getBookingPath = (placeId) =>
    `/booking?type=place&itemId=${encodeURIComponent(placeId)}`;

const FAVORITES_KEY = 'wasla-favorites';
const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';

// Brand accent used by the Destinations cards
const ACCENT = 'bg-[#F47C36] hover:bg-[#D96322] shadow-lg shadow-orange-500/25';

const text = {
    en: {
        home: 'Home',
        destinations: 'Destinations',
        backToExplore: 'Back to Explore',
        bookNow: 'Book Now',
        bookYourVisit: 'Plan your visit',
        bookHint: 'Pick a date and explore it with a local guide.',
        overview: 'Overview',
        gallery: 'Gallery',
        location: 'Location',
        aboutPlace: 'About the Place',
        inOtherLanguage: 'بالعربية',
        quickFacts: 'At a Glance',
        governorate: 'Governorate',
        city: 'City',
        district: 'District',
        category: 'Category',
        coordinates: 'Coordinates',
        directions: 'Get Directions',
        hours: 'Visiting Hours',
        fee: 'Entrance Fee',
        website: 'Official Website',
        visitWebsite: 'Visit Website',
        notAvailable: 'Check on site',
        photos: 'photos',
        viewAll: 'View all',
        noDescription: 'No description available yet. Explore the location and plan your visit.',
        save: 'Save',
        saved: 'Saved',
        share: 'Share',
        linkCopied: 'Link copied',
        alsoLike: 'You May Also Like',
        alsoLikeHint: 'More places worth the trip',
        readyTitle: 'Ready to explore',
        readyText: 'Book your visit now and enjoy an unforgettable experience.',
        loginTitle: 'Please Login First',
        loginText: 'You need to log in to book this place.',
        loginSaveText: 'You need to log in to save this place to your favorites.',
        cancel: 'Cancel',
        login: 'Login',
        close: 'Close',
        notFoundTitle: 'Place Not Found',
        notFoundText: "The place you're looking for doesn't exist or may have been removed.",
    },
    ar: {
        home: 'الرئيسية',
        destinations: 'الوجهات',
        backToExplore: 'العودة للوجهات',
        bookNow: 'احجز الآن',
        bookYourVisit: 'خطّط لزيارتك',
        bookHint: 'اختر موعدك واستكشف المكان مع مرشد محلي.',
        overview: 'نظرة عامة',
        gallery: 'معرض الصور',
        location: 'الموقع',
        aboutPlace: 'نبذة عن المكان',
        inOtherLanguage: 'In English',
        quickFacts: 'لمحة سريعة',
        governorate: 'المحافظة',
        city: 'المدينة',
        district: 'المنطقة',
        category: 'التصنيف',
        coordinates: 'الإحداثيات',
        directions: 'الاتجاهات',
        hours: 'مواعيد الزيارة',
        fee: 'رسوم الدخول',
        website: 'الموقع الرسمي',
        visitWebsite: 'زيارة الموقع',
        notAvailable: 'يُرجى التحقق في المكان',
        photos: 'صور',
        viewAll: 'عرض الكل',
        noDescription: 'لا يوجد وصف متاح حاليًا. استكشف الموقع وخطّط لزيارتك.',
        save: 'حفظ',
        saved: 'محفوظ',
        share: 'مشاركة',
        linkCopied: 'تم نسخ الرابط',
        alsoLike: 'قد يعجبك أيضًا',
        alsoLikeHint: 'أماكن أخرى تستحق الزيارة',
        readyTitle: 'جاهز لاستكشاف',
        readyText: 'احجز زيارتك الآن واستمتع بتجربة لا تُنسى.',
        loginTitle: 'سجّل الدخول أولًا',
        loginText: 'يجب تسجيل الدخول لحجز هذا المكان.',
        loginSaveText: 'يجب تسجيل الدخول لحفظ هذا المكان في المفضلة.',
        cancel: 'إلغاء',
        login: 'تسجيل الدخول',
        close: 'إغلاق',
        notFoundTitle: 'المكان غير موجود',
        notFoundText: 'المكان الذي تبحث عنه غير موجود أو ربما تم حذفه.',
    },
};

// The dataset mixes Arabic and English governorate names
const governorates = {
    'القاهرة': { ar: 'القاهرة', en: 'Cairo' },
    'الجيزة': { ar: 'الجيزة', en: 'Giza' },
    'الإسكندرية': { ar: 'الإسكندرية', en: 'Alexandria' },
    'البحيرة': { ar: 'البحيرة', en: 'Beheira' },
    'الشرقية': { ar: 'الشرقية', en: 'Sharqia' },
    'البحر الأحمر': { ar: 'البحر الأحمر', en: 'Red Sea' },
    Aswan: { ar: 'أسوان', en: 'Aswan' },
    Luxor: { ar: 'الأقصر', en: 'Luxor' },
};

const categories = {
    museum: { ar: 'متحف', en: 'Museum' },
    archaeological_site: { ar: 'موقع أثري', en: 'Archaeological Site' },
    historical: { ar: 'معلم تاريخي', en: 'Historical' },
    historic_house: { ar: 'بيت تاريخي', en: 'Historic House' },
    religious: { ar: 'مكان ديني', en: 'Religious' },
    religious_heritage: { ar: 'تراث ديني', en: 'Religious Heritage' },
    monument: { ar: 'نصب تذكاري', en: 'Monument' },
    historic_fort: { ar: 'حصن تاريخي', en: 'Historic Fort' },
    historic_fortress: { ar: 'قلعة تاريخية', en: 'Historic Fortress' },
    castle: { ar: 'قلعة', en: 'Castle' },
    palace: { ar: 'قصر', en: 'Palace' },
    temple: { ar: 'معبد', en: 'Temple' },
    natural_landmark: { ar: 'معلم طبيعي', en: 'Natural Landmark' },
    natural_lakes: { ar: 'بحيرات طبيعية', en: 'Natural Lakes' },
    island: { ar: 'جزيرة', en: 'Island' },
    lighthouse: { ar: 'فنار', en: 'Lighthouse' },
    marina: { ar: 'مارينا', en: 'Marina' },
    waterfront: { ar: 'واجهة بحرية', en: 'Waterfront' },
    cultural: { ar: 'ثقافي', en: 'Cultural' },
    cultural_center: { ar: 'مركز ثقافي', en: 'Cultural Center' },
    cultural_venue: { ar: 'مكان ثقافي', en: 'Cultural Venue' },
    royal_necropolis: { ar: 'جبانة ملكية', en: 'Royal Necropolis' },
    historic_street: { ar: 'شارع تاريخي', en: 'Historic Street' },
    historic_gate: { ar: 'باب تاريخي', en: 'Historic Gate' },
    historic_mill: { ar: 'طاحونة تاريخية', en: 'Historic Mill' },
    historic_monument: { ar: 'أثر تاريخي', en: 'Historic Monument' },
    landmark: { ar: 'معلم', en: 'Landmark' },
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const translate = (map, value, language) =>
    map[value]?.[language] ?? value?.replaceAll('_', ' ') ?? '';

const getName = (place, language) =>
    language === 'ar' ? place.nameAr || place.nameEn : place.nameEn || place.nameAr;

const stripHtml = (value = '') => value.replace(/<[^>]*>/g, '').trim();

// Each logged-in user has their own saved places
const getFavoritesKey = (user) => (user ? `${FAVORITES_KEY}-${user.id ?? user.email}` : null);

function readFavorites(user) {
    const key = getFavoritesKey(user);
    if (!key) return [];

    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

// Extra photos for the gallery from Wikimedia Commons (same source as PlaceImage)
async function fetchGalleryImages(query) {
    try {
        const { data } = await axios.get(COMMONS_API, {
            params: {
                action: 'query',
                generator: 'search',
                gsrsearch: `${query} filetype:bitmap`,
                gsrnamespace: 6,
                gsrlimit: 10,
                prop: 'imageinfo',
                iiprop: 'url|extmetadata',
                iiurlwidth: 1200,
                format: 'json',
                origin: '*',
            },
        });

        return Object.values(data.query?.pages || {})
            .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
            .map((page) => page.imageinfo?.[0])
            .filter((info) => info?.thumburl)
            .map((info) => ({
                url: info.thumburl,
                pageUrl: info.descriptionurl,
                credit: stripHtml(info.extmetadata?.Artist?.value) || 'Wikimedia Commons',
            }));
    } catch {
        return [];
    }
}

const SECTIONS = ['overview', 'gallery', 'location'];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function PlaceDetailsPage() {
    const { placeId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated, user } = useAuth();
    const { language } = usePreferences();

    const [heroFailed, setHeroFailed] = useState(false);
    const [extraImages, setExtraImages] = useState([]);
    const [lightboxIndex, setLightboxIndex] = useState(null);
    const [activeSection, setActiveSection] = useState('overview');
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [loginReason, setLoginReason] = useState('book');
    const [favorites, setFavorites] = useState(() => readFavorites(user));
    const [toast, setToast] = useState('');
    const relatedRef = useRef(null);

    const isArabic = language === 'ar';
    const tr = text[language] ?? text.en;

    const place = useMemo(
        () => placesData.find((item) => String(item.id) === placeId),
        [placeId]
    );

    const relatedPlaces = useMemo(() => {
        if (!place) return [];

        const others = placesData.filter((item) => item.id !== place.id && item.imageUrl);
        const sameGovernorate = others.filter((item) => item.governorate === place.governorate);
        const sameCategory = others.filter(
            (item) => item.category === place.category && item.governorate !== place.governorate
        );

        return [...sameGovernorate, ...sameCategory].slice(0, 8);
    }, [place]);

    // Main photo first, then extra photos from Commons
    const gallery = useMemo(() => {
        if (!place) return [];

        const main =
            place.imageUrl && !heroFailed
                ? [{ url: place.imageUrl, pageUrl: place.imagePageUrl, credit: place.imageSource }]
                : [];

        return [...main, ...extraImages].slice(0, 9);
    }, [place, heroFailed, extraImages]);

    /* ---------- Effects ---------- */

    useEffect(() => {
        window.scrollTo({ top: 0 });
        setHeroFailed(false);
        setExtraImages([]);
        setLightboxIndex(null);
        setActiveSection('overview');
    }, [placeId]);

    useEffect(() => {
        if (!place) return undefined;

        let active = true;
        fetchGalleryImages(place.nameEn || place.nameAr).then((images) => {
            if (active) setExtraImages(images);
        });

        return () => {
            active = false;
        };
    }, [place]);

    // Reload saved places on login / logout
    useEffect(() => {
        setFavorites(readFavorites(user));
    }, [user]);

    useEffect(() => {
        if (place) document.title = `${getName(place, language)} | WASLA`;
    }, [place, language]);

    // Highlight the section currently on screen
    useEffect(() => {
        if (!place) return undefined;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) setActiveSection(entry.target.id);
                });
            },
            { rootMargin: '-35% 0px -60% 0px' }
        );

        SECTIONS.forEach((id) => {
            const element = document.getElementById(id);
            if (element) observer.observe(element);
        });

        return () => observer.disconnect();
    }, [place, gallery.length]);

    // Keyboard: Esc closes dialogs, arrows move in the lightbox
    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setShowLoginModal(false);
                setLightboxIndex(null);
            }

            if (lightboxIndex === null) return;

            const forward = isArabic ? 'ArrowLeft' : 'ArrowRight';
            const backward = isArabic ? 'ArrowRight' : 'ArrowLeft';

            if (event.key === forward) setLightboxIndex((i) => (i + 1) % gallery.length);
            if (event.key === backward) setLightboxIndex((i) => (i - 1 + gallery.length) % gallery.length);
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [lightboxIndex, gallery.length, isArabic]);

    // Lock page scroll while a dialog is open
    useEffect(() => {
        const isOpen = showLoginModal || lightboxIndex !== null;
        document.body.style.overflow = isOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [showLoginModal, lightboxIndex]);

    useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => setToast(''), 2200);
        return () => clearTimeout(timer);
    }, [toast]);

    /* ---------- Not Found ---------- */

    if (!place) {
        return <NotFound tr={tr} />;
    }

    /* ---------- Derived data ---------- */

    const mainName = getName(place, language);
    const secondName = isArabic ? place.nameEn : place.nameAr;
    const mainDescription = isArabic ? place.descriptionAr : place.descriptionEn;
    const secondDescription = isArabic ? place.descriptionEn : place.descriptionAr;

    const governorateName = translate(governorates, place.governorate, language);
    const categoryName = translate(categories, place.category, language);

    const hasCoordinates = Number.isFinite(place.latitude) && Number.isFinite(place.longitude);

    const mapUrl =
        place.mapUrl ||
        (hasCoordinates ? `https://www.google.com/maps?q=${place.latitude},${place.longitude}` : null);

    const mapEmbedUrl = hasCoordinates
        ? `https://www.openstreetmap.org/export/embed.html?bbox=${place.longitude - 0.008},${place.latitude - 0.005},${place.longitude + 0.008},${place.latitude + 0.005}&layer=mapnik&marker=${place.latitude},${place.longitude}`
        : null;

    const address = [place.district, place.city, governorateName]
        .filter(Boolean)
        .filter((value, index, list) => list.indexOf(value) === index)
        .join('، ');

    const facts = [
        { icon: MapPin, label: tr.governorate, value: governorateName },
        place.city && place.city !== place.governorate && { icon: Landmark, label: tr.city, value: place.city },
        place.district && { icon: Navigation, label: tr.district, value: place.district },
        place.category && { icon: Compass, label: tr.category, value: categoryName },
    ].filter(Boolean);

    const isFavorite = favorites.includes(place.id);
    const heroImage = place.imageUrl && !heroFailed ? place.imageUrl : null;
    const BackArrow = isArabic ? ArrowRight : ArrowLeft;

    /* ---------- Actions ---------- */

    const askToLogin = (reason) => {
        setLoginReason(reason);
        setShowLoginModal(true);
    };

    const handleBookNow = () => {
        if (!isAuthenticated) {
            askToLogin('book');
            return;
        }
        navigate(getBookingPath(place.id));
    };

    const goToLogin = () => navigate('/login', { state: { from: location.pathname } });

    const toggleFavorite = () => {
        if (!isAuthenticated) {
            askToLogin('save');
            return;
        }

        const next = isFavorite ? favorites.filter((id) => id !== place.id) : [...favorites, place.id];
        setFavorites(next);
        setToast(isFavorite ? '' : tr.saved);

        try {
            localStorage.setItem(getFavoritesKey(user), JSON.stringify(next));
        } catch {
            // Favorites still work for the current session.
        }
    };

    const sharePlace = async () => {
        const url = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({ title: mainName, url });
                return;
            }
            await navigator.clipboard.writeText(url);
            setToast(tr.linkCopied);
        } catch {
            // The user closed the share sheet.
        }
    };

    const scrollToSection = (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const scrollRelated = (direction) => {
        const container = relatedRef.current;
        if (!container) return;
        const amount = container.clientWidth * 0.8 * direction * (isArabic ? -1 : 1);
        container.scrollBy({ left: amount, behavior: 'smooth' });
    };

    const sectionLinks = [
        { id: 'overview', label: tr.overview, icon: Landmark },
        gallery.length > 0 && { id: 'gallery', label: tr.gallery, icon: Images },
        hasCoordinates && { id: 'location', label: tr.location, icon: MapPin },
    ].filter(Boolean);

    /* ---------- Render ---------- */

    return (
        <div className="pb-28 lg:pb-20">
            {/* ======================= HERO ======================= */}
            <section className="relative isolate overflow-hidden bg-[var(--wasla-primary-dark)]">
                {heroImage ? (
                    <img
                        src={heroImage}
                        alt={mainName}
                        onError={() => setHeroFailed(true)}
                        className="wasla-kenburns absolute inset-0 -z-10 h-full w-full object-cover"
                    />
                ) : (
                    <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[var(--wasla-primary-dark)] via-[var(--wasla-primary)] to-[#F47C36]/70" />
                )}

                {/* Readability overlays */}
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/45 to-black/30" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/40 to-transparent rtl:bg-gradient-to-l" />

                {/* pt-32 leaves room for the fixed navbar */}
                <div className="mx-auto flex min-h-[560px] max-w-7xl flex-col px-4 pb-24 pt-32 sm:px-6 md:min-h-[640px] lg:px-8">
                    {/* Top bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 rounded-full bg-black/25 px-4 py-2 text-sm text-white/75 backdrop-blur-md">
                            <Link to="/" className="transition hover:text-white">{tr.home}</Link>
                            <ChevronRight size={14} className="shrink-0 rtl:rotate-180" />
                            <Link to="/places" className="transition hover:text-white">{tr.destinations}</Link>
                            <ChevronRight size={14} className="shrink-0 rtl:rotate-180" />
                            <span className="truncate font-semibold text-white">{mainName}</span>
                        </nav>

                        <div className="flex items-center gap-2">
                            <GlassButton onClick={toggleFavorite} active={isFavorite} label={isFavorite ? tr.saved : tr.save}>
                                <Heart size={17} className={isFavorite ? 'fill-current' : ''} />
                            </GlassButton>
                            <GlassButton onClick={sharePlace} label={tr.share}>
                                <Share2 size={17} />
                            </GlassButton>
                        </div>
                    </div>

                    {/* Title block */}
                    <div className="mt-auto max-w-3xl pt-16 text-white">
                        <div className="wasla-rise flex flex-wrap gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F47C36] px-3.5 py-1.5 text-sm font-bold shadow-lg shadow-orange-500/30">
                                <MapPin size={14} />
                                {governorateName}
                            </span>
                            {place.category && (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-sm font-medium backdrop-blur-md">
                                    <Landmark size={14} />
                                    {categoryName}
                                </span>
                            )}
                        </div>

                        <h1 className="wasla-rise mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight [animation-delay:80ms] sm:text-5xl lg:text-6xl">
                            {mainName}
                        </h1>

                        {secondName && secondName !== mainName && (
                            <p
                                dir={isArabic ? 'ltr' : 'rtl'}
                                className="wasla-rise mt-3 text-xl font-medium text-white/75 [animation-delay:160ms] md:text-2xl ltr:text-left rtl:text-right"
                            >
                                {secondName}
                            </p>
                        )}

                        {gallery.length > 1 && (
                            <button
                                type="button"
                                onClick={() => setLightboxIndex(0)}
                                className="wasla-rise mt-7 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur-md transition [animation-delay:240ms] hover:bg-white/20"
                            >
                                <Camera size={16} />
                                {gallery.length} {tr.photos}
                            </button>
                        )}
                    </div>
                </div>

                {/* Soft curve into the page */}
                <svg className="absolute -bottom-px left-0 h-10 w-full text-[var(--wasla-background)] md:h-14" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
                    <path fill="currentColor" d="M0,60 C360,0 1080,0 1440,60 L1440,60 L0,60 Z" />
                </svg>
            </section>

            {/* ======================= QUICK INFO ======================= */}
            <section className="relative z-10 mx-auto -mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid divide-y divide-[var(--wasla-border)] overflow-hidden rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-2xl shadow-black/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x rtl:lg:divide-x-reverse">
                    <StatTile icon={MapPin} label={tr.governorate} value={governorateName} />
                    <StatTile icon={Clock} label={tr.hours} value={place.openingHours || tr.notAvailable} muted={!place.openingHours} />
                    <StatTile icon={Ticket} label={tr.fee} value={place.entryFee || tr.notAvailable} muted={!place.entryFee} />
                    <StatTile
                        icon={Globe}
                        label={tr.website}
                        value={tr.notAvailable}
                        muted={!place.website}
                        link={place.website}
                        linkText={tr.visitWebsite}
                    />
                </div>
            </section>

            {/* ======================= SECTION NAV ======================= */}
            <div className="sticky top-[104px] z-30 mt-10 border-y border-[var(--wasla-border)] bg-[var(--wasla-background)]/85 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
                    {sectionLinks.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => scrollToSection(id)}
                            aria-current={activeSection === id ? 'true' : undefined}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
                                activeSection === id
                                    ? 'bg-[var(--wasla-primary)] text-white shadow-md'
                                    : 'text-[var(--wasla-muted)] hover:bg-[var(--wasla-surface)] hover:text-[var(--wasla-text)]'
                            }`}
                        >
                            <Icon size={16} />
                            {label}
                        </button>
                    ))}

                    <button
                        type="button"
                        onClick={handleBookNow}
                        className={`ms-auto hidden shrink-0 items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-white transition md:inline-flex lg:hidden ${ACCENT}`}
                    >
                        <CalendarCheck size={16} />
                        {tr.bookNow}
                    </button>
                </div>
            </div>

            {/* ======================= BODY ======================= */}
            <div className="mx-auto mt-10 grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-8">
                <div className="min-w-0 space-y-14">
                    {/* ---------- Overview ---------- */}
                    <section id="overview" className="scroll-mt-48">
                        <SectionTitle eyebrow={tr.overview} title={tr.aboutPlace} />

                        <p className="mt-6 text-lg leading-9 text-[var(--wasla-text)] md:text-xl md:leading-10">
                            {mainDescription || tr.noDescription}
                        </p>

                        {secondDescription && (
                            <figure className="relative mt-8 overflow-hidden rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-6 ps-8">
                                <span className="absolute inset-y-0 start-0 w-1.5 bg-gradient-to-b from-[#F47C36] to-[var(--wasla-primary)]" />
                                <figcaption className="text-xs font-bold uppercase tracking-[0.2em] text-[#F47C36]">
                                    {tr.inOtherLanguage}
                                </figcaption>
                                <p dir={isArabic ? 'ltr' : 'rtl'} className="mt-2 leading-8 text-[var(--wasla-muted)]">
                                    {secondDescription}
                                </p>
                            </figure>
                        )}

                        <h3 className="mt-10 text-sm font-bold uppercase tracking-[0.2em] text-[var(--wasla-muted)]">
                            {tr.quickFacts}
                        </h3>
                        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                            {facts.map(({ icon: Icon, label, value }) => (
                                <div
                                    key={label}
                                    className="group flex items-center gap-4 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-4 transition hover:-translate-y-0.5 hover:border-[#F47C36]/50 hover:shadow-lg hover:shadow-black/5"
                                >
                                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--wasla-background)] text-[var(--wasla-primary)] transition group-hover:bg-[#F47C36] group-hover:text-white">
                                        <Icon size={20} />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-xs text-[var(--wasla-muted)]">{label}</dt>
                                        <dd className="truncate font-bold">{value}</dd>
                                    </div>
                                </div>
                            ))}
                        </dl>
                    </section>

                    {/* ---------- Gallery (bento) ---------- */}
                    {gallery.length > 0 && (
                        <section id="gallery" className="scroll-mt-48">
                            <div className="flex items-end justify-between gap-4">
                                <SectionTitle eyebrow={`${gallery.length} ${tr.photos}`} title={tr.gallery} />
                                {gallery.length > 5 && (
                                    <button
                                        type="button"
                                        onClick={() => setLightboxIndex(0)}
                                        className="shrink-0 text-sm font-bold text-[#F47C36] hover:underline"
                                    >
                                        {tr.viewAll}
                                    </button>
                                )}
                            </div>

                            <div className="mt-6 grid auto-rows-[140px] grid-cols-2 gap-3 md:auto-rows-[170px] md:grid-cols-4">
                                {gallery.slice(0, 5).map((image, index) => (
                                    <button
                                        key={image.url}
                                        type="button"
                                        onClick={() => setLightboxIndex(index)}
                                        className={`group relative overflow-hidden rounded-2xl bg-[var(--wasla-surface)] ${
                                            index === 0 ? 'col-span-2 row-span-2' : ''
                                        }`}
                                    >
                                        <img
                                            src={image.url}
                                            alt={`${mainName} ${index + 1}`}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                                        />
                                        <span className="absolute inset-0 bg-black/0 transition group-hover:bg-black/20" />
                                        {index === 4 && gallery.length > 5 && (
                                            <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-2xl font-bold text-white">
                                                +{gallery.length - 5}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* ---------- Location ---------- */}
                    {hasCoordinates && (
                        <section id="location" className="scroll-mt-48">
                            <SectionTitle eyebrow={governorateName} title={tr.location} />

                            <div className="relative mt-6 overflow-hidden rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)]">
                                <iframe title={mainName} src={mapEmbedUrl} loading="lazy" className="h-[380px] w-full md:h-[440px]" />

                                {/* Floating address card */}
                                <div className="absolute inset-x-4 bottom-4 flex flex-col gap-4 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)]/95 p-5 shadow-xl backdrop-blur-md sm:flex-row sm:items-center sm:justify-between md:inset-x-6 md:bottom-6">
                                    <div className="flex min-w-0 items-start gap-3">
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F47C36] text-white">
                                            <MapPin size={20} />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate font-bold">{address}</p>
                                            <p className="mt-0.5 text-sm text-[var(--wasla-muted)]">
                                                {tr.coordinates}: <span dir="ltr">{place.latitude.toFixed(4)}, {place.longitude.toFixed(4)}</span>
                                            </p>
                                        </div>
                                    </div>

                                    {mapUrl && (
                                        <a
                                            href={mapUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--wasla-primary)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--wasla-primary-dark)]"
                                        >
                                            <Navigation size={16} />
                                            {tr.directions}
                                        </a>
                                    )}
                                </div>
                            </div>
                        </section>
                    )}
                </div>

                {/* ---------- Booking card (desktop) ---------- */}
                <aside className="hidden lg:block">
                    <div className="sticky top-48 overflow-hidden rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-2xl shadow-black/10">
                        <div className="relative overflow-hidden bg-gradient-to-br from-[var(--wasla-primary)] to-[var(--wasla-primary-dark)] p-7 text-white">
                            <Compass size={140} className="pointer-events-none absolute -top-8 text-white/[0.07] ltr:-right-8 rtl:-left-8" />
                            <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                                <CalendarCheck size={22} />
                            </span>
                            <h2 className="relative mt-4 text-2xl font-extrabold">{tr.bookYourVisit}</h2>
                            <p className="relative mt-1.5 text-sm leading-6 text-white/75">{tr.bookHint}</p>
                        </div>

                        <div className="space-y-1 p-3">
                            <SideRow icon={MapPin} label={tr.location} value={address} />
                            <SideRow icon={Clock} label={tr.hours} value={place.openingHours || tr.notAvailable} />
                            <SideRow icon={Ticket} label={tr.fee} value={place.entryFee || tr.notAvailable} />
                        </div>

                        <div className="space-y-3 border-t border-[var(--wasla-border)] p-6">
                            <button
                                type="button"
                                onClick={handleBookNow}
                                className={`group flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-extrabold text-white transition hover:-translate-y-0.5 ${ACCENT}`}
                            >
                                {tr.bookNow}
                                <ArrowRight size={18} className="transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                            </button>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={toggleFavorite}
                                    className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                                        isFavorite
                                            ? 'border-[#F47C36]/40 bg-[#F47C36]/10 text-[#F47C36]'
                                            : 'border-[var(--wasla-border)] hover:border-[var(--wasla-primary)]'
                                    }`}
                                >
                                    <Heart size={16} className={isFavorite ? 'fill-current' : ''} />
                                    {isFavorite ? tr.saved : tr.save}
                                </button>
                                <button
                                    type="button"
                                    onClick={sharePlace}
                                    className="flex items-center justify-center gap-2 rounded-xl border border-[var(--wasla-border)] px-4 py-3 text-sm font-semibold transition hover:border-[var(--wasla-primary)]"
                                >
                                    <Share2 size={16} />
                                    {tr.share}
                                </button>
                            </div>

                            <Link
                                to="/places"
                                className="flex items-center justify-center gap-2 pt-1 text-sm font-medium text-[var(--wasla-muted)] transition hover:text-[var(--wasla-text)]"
                            >
                                <BackArrow size={15} />
                                {tr.backToExplore}
                            </Link>
                        </div>
                    </div>
                </aside>
            </div>

            {/* ======================= CTA ======================= */}
            <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-[2rem] bg-[var(--wasla-primary-dark)] text-white">
                    {heroImage && (
                        <img src={heroImage} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-25" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-[var(--wasla-primary-dark)] via-[var(--wasla-primary-dark)]/90 to-transparent rtl:bg-gradient-to-l" />

                    <div className="relative flex flex-col items-start justify-between gap-8 p-8 md:flex-row md:items-center md:p-12">
                        <div className="max-w-xl">
                            <h2 className="text-3xl font-extrabold leading-tight md:text-4xl">
                                {tr.readyTitle} <span className="text-[#F47C36]">{governorateName}</span>
                                {isArabic ? '؟' : '?'}
                            </h2>
                            <p className="mt-3 text-lg text-white/75">{tr.readyText}</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleBookNow}
                            className={`group inline-flex shrink-0 items-center gap-3 rounded-2xl px-8 py-4 text-lg font-extrabold text-white transition hover:-translate-y-0.5 ${ACCENT}`}
                        >
                            <CalendarCheck size={20} />
                            {tr.bookNow}
                            <ArrowRight size={18} className="transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                        </button>
                    </div>
                </div>
            </section>

            {/* ======================= RELATED ======================= */}
            {relatedPlaces.length > 0 && (
                <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-end justify-between gap-4">
                        <SectionTitle eyebrow={tr.alsoLikeHint} title={tr.alsoLike} />
                        <div className="flex shrink-0 gap-2">
                            <CircleButton onClick={() => scrollRelated(-1)} label="Previous">
                                <ChevronLeft size={18} className="rtl:rotate-180" />
                            </CircleButton>
                            <CircleButton onClick={() => scrollRelated(1)} label="Next">
                                <ChevronRight size={18} className="rtl:rotate-180" />
                            </CircleButton>
                        </div>
                    </div>

                    <div
                        ref={relatedRef}
                        className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                        {relatedPlaces.map((item) => (
                            <Link
                                key={item.id}
                                to={`/places/${item.id}`}
                                className="group relative h-80 w-64 shrink-0 snap-start overflow-hidden rounded-3xl bg-[var(--wasla-primary-dark)] sm:w-72"
                            >
                                <img
                                    src={item.imageUrl}
                                    alt={getName(item, language)}
                                    loading="lazy"
                                    onError={(e) => { e.currentTarget.style.opacity = '0'; }}
                                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                                    <span className="text-xs font-bold uppercase tracking-wider text-[#F47C36]">
                                        {translate(categories, item.category, language)}
                                    </span>
                                    <h3 className="mt-1 line-clamp-2 text-lg font-bold leading-snug">{getName(item, language)}</h3>
                                    <p className="mt-2 flex items-center gap-1 text-sm text-white/70">
                                        <MapPin size={13} />
                                        {translate(governorates, item.governorate, language)}
                                    </p>
                                </div>
                                <span className="absolute top-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-white text-[var(--wasla-primary)] opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100 ltr:right-4 rtl:left-4">
                                    <ArrowRight size={18} className="rtl:rotate-180" />
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* ======================= MOBILE BOOKING BAR ======================= */}
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--wasla-border)] bg-[var(--wasla-surface)]/90 px-4 py-3 backdrop-blur-xl md:hidden">
                <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                        <p className="truncate font-bold">{mainName}</p>
                        <p className="flex items-center gap-1 text-xs text-[var(--wasla-muted)]">
                            <MapPin size={12} />
                            {governorateName}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleBookNow}
                        className={`inline-flex h-12 shrink-0 items-center gap-2 rounded-xl px-6 font-bold text-white ${ACCENT}`}
                    >
                        <CalendarCheck size={18} />
                        {tr.bookNow}
                    </button>
                </div>
            </div>

            {/* ======================= TOAST ======================= */}
            {toast && (
                <div role="status" className="wasla-rise fixed bottom-24 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[var(--wasla-primary-dark)] px-5 py-3 text-sm font-semibold text-white shadow-2xl md:bottom-8">
                    <Check size={16} className="text-[#F47C36]" />
                    {toast}
                </div>
            )}

            {/* ======================= LIGHTBOX ======================= */}
            {lightboxIndex !== null && gallery[lightboxIndex] && (
                <div className="fixed inset-0 z-[70] flex flex-col bg-black/95 backdrop-blur-sm" role="dialog" aria-modal="true">
                    <div className="flex items-center justify-between p-4 text-white">
                        <span className="text-sm font-medium text-white/70">
                            {lightboxIndex + 1} / {gallery.length}
                        </span>
                        <button
                            type="button"
                            onClick={() => setLightboxIndex(null)}
                            aria-label={tr.close}
                            className="rounded-full bg-white/10 p-2 transition hover:bg-white/20"
                        >
                            <X size={22} />
                        </button>
                    </div>

                    <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-20">
                        <img
                            key={gallery[lightboxIndex].url}
                            src={gallery[lightboxIndex].url}
                            alt={`${mainName} ${lightboxIndex + 1}`}
                            className="wasla-fade max-h-full max-w-full rounded-xl object-contain"
                        />

                        {gallery.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    aria-label="Previous"
                                    onClick={() => setLightboxIndex((i) => (i - 1 + gallery.length) % gallery.length)}
                                    className="absolute start-3 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/25 md:start-6"
                                >
                                    <ChevronLeft size={24} className="rtl:rotate-180" />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Next"
                                    onClick={() => setLightboxIndex((i) => (i + 1) % gallery.length)}
                                    className="absolute end-3 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/25 md:end-6"
                                >
                                    <ChevronRight size={24} className="rtl:rotate-180" />
                                </button>
                            </>
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-4 p-4">
                        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
                            {gallery.map((image, index) => (
                                <button
                                    key={image.url}
                                    type="button"
                                    onClick={() => setLightboxIndex(index)}
                                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg transition ${
                                        index === lightboxIndex ? 'ring-2 ring-[#F47C36]' : 'opacity-50 hover:opacity-100'
                                    }`}
                                >
                                    <img src={image.url} alt="" className="h-full w-full object-cover" />
                                </button>
                            ))}
                        </div>
                        {gallery[lightboxIndex].pageUrl && (
                            <a
                                href={gallery[lightboxIndex].pageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hidden max-w-xs shrink-0 truncate text-xs text-white/60 hover:text-white md:block"
                            >
                                © {gallery[lightboxIndex].credit}
                            </a>
                        )}
                    </div>
                </div>
            )}

            {/* ======================= LOGIN MODAL ======================= */}
            {showLoginModal && (
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
                    onClick={() => setShowLoginModal(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="wasla-pop relative w-full max-w-sm overflow-hidden rounded-3xl bg-[var(--wasla-surface)] text-center shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="h-1.5 bg-gradient-to-r from-[var(--wasla-primary)] to-[#F47C36]" />

                        <button
                            type="button"
                            aria-label={tr.close}
                            onClick={() => setShowLoginModal(false)}
                            className="absolute top-5 rounded-full p-1.5 text-[var(--wasla-muted)] transition hover:bg-[var(--wasla-background)] ltr:right-4 rtl:left-4"
                        >
                            <X size={20} />
                        </button>

                        <div className="p-8">
                            <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
                                <span className="absolute inset-0 animate-ping rounded-full bg-[#F47C36]/20" />
                                <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#F47C36]/10 text-[#F47C36]">
                                    <Lock size={32} />
                                </span>
                            </div>

                            <h2 className="mt-6 text-xl font-extrabold">{tr.loginTitle}</h2>
                            <p className="mt-2 text-sm text-[var(--wasla-muted)]">{loginReason === 'save' ? tr.loginSaveText : tr.loginText}</p>

                            <div className="mt-7 grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowLoginModal(false)}
                                    className="rounded-xl border border-[var(--wasla-border)] px-4 py-3 font-semibold transition hover:bg-[var(--wasla-background)]"
                                >
                                    {tr.cancel}
                                </button>
                                <button
                                    type="button"
                                    onClick={goToLogin}
                                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 font-bold text-white transition ${ACCENT}`}
                                >
                                    {tr.login}
                                    <ArrowRight size={16} className="rtl:rotate-180" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Page-only animations (scoped by the wasla- prefix) */}
            <style>{`
                @keyframes wasla-kenburns { from { transform: scale(1.12); } to { transform: scale(1); } }
                @keyframes wasla-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
                @keyframes wasla-pop { from { opacity: 0; transform: scale(.92); } to { opacity: 1; transform: none; } }
                @keyframes wasla-fade { from { opacity: 0; } to { opacity: 1; } }
                .wasla-kenburns { animation: wasla-kenburns 9s ease-out both; }
                .wasla-rise { animation: wasla-rise .7s cubic-bezier(.2,.7,.2,1) both; }
                .wasla-pop { animation: wasla-pop .25s ease-out both; }
                .wasla-fade { animation: wasla-fade .3s ease-out both; }
                @media (prefers-reduced-motion: reduce) {
                    .wasla-kenburns, .wasla-rise, .wasla-pop, .wasla-fade { animation: none; }
                }
            `}</style>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Small components                                                   */
/* ------------------------------------------------------------------ */

function NotFound({ tr }) {
    return (
        <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden px-4 pb-16 pt-32">
            <div className="pointer-events-none absolute top-10 h-80 w-80 rounded-full bg-[#F47C36]/15 blur-3xl ltr:-left-20 rtl:-right-20" />
            <div className="pointer-events-none absolute bottom-0 h-80 w-80 rounded-full bg-[color:var(--wasla-primary)]/15 blur-3xl ltr:-right-20 rtl:-left-20" />

            <div className="relative max-w-md text-center">
                <div className="relative mx-auto flex h-36 w-36 items-center justify-center">
                    <span className="absolute inset-0 animate-ping rounded-full bg-[#F47C36]/10 [animation-duration:2.5s]" />
                    <span className="absolute inset-3 rounded-full border-2 border-dashed border-[#F47C36]/40" />
                    <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[var(--wasla-surface)] shadow-xl">
                        <MapPinOff size={44} className="text-[#F47C36]" />
                    </span>
                </div>

                <h1 className="mt-8 text-3xl font-extrabold md:text-4xl">{tr.notFoundTitle}</h1>
                <p className="mt-3 leading-7 text-[var(--wasla-muted)]">{tr.notFoundText}</p>

                <Link
                    to="/places"
                    className={`mt-8 inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 font-bold text-white transition hover:-translate-y-0.5 ${ACCENT}`}
                >
                    <ArrowLeft size={18} className="rtl:rotate-180" />
                    {tr.backToExplore}
                </Link>
            </div>
        </section>
    );
}

function SectionTitle({ eyebrow, title }) {
    return (
        <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F47C36]">{eyebrow}</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h2>
        </div>
    );
}

function GlassButton({ onClick, active, label, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold backdrop-blur-md transition ${
                active ? 'bg-white text-[#F47C36]' : 'bg-black/25 text-white hover:bg-white/25'
            }`}
        >
            {children}
            <span className="hidden sm:inline">{label}</span>
        </button>
    );
}

function CircleButton({ onClick, label, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--wasla-border)] bg-[var(--wasla-surface)] transition hover:border-[#F47C36] hover:bg-[#F47C36] hover:text-white"
        >
            {children}
        </button>
    );
}

function StatTile({ icon: Icon, label, value, muted, link, linkText }) {
    return (
        <div className="flex items-center gap-4 p-5 lg:p-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F47C36]/10 text-[#F47C36]">
                <Icon size={22} />
            </span>
            <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--wasla-muted)]">{label}</p>
                {link ? (
                    <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1 font-bold text-[var(--wasla-primary)] hover:text-[#F47C36]"
                    >
                        {linkText}
                        <ExternalLink size={14} />
                    </a>
                ) : (
                    <p className={`mt-0.5 truncate font-bold ${muted ? 'text-[var(--wasla-muted)]' : ''}`}>{value}</p>
                )}
            </div>
        </div>
    );
}

function SideRow({ icon: Icon, label, value }) {
    return (
        <div className="flex items-start gap-3 rounded-xl px-4 py-3 transition hover:bg-[var(--wasla-background)]">
            <Icon size={18} className="mt-0.5 shrink-0 text-[#F47C36]" />
            <div className="min-w-0">
                <p className="text-xs text-[var(--wasla-muted)]">{label}</p>
                <p className="text-sm font-semibold">{value}</p>
            </div>
        </div>
    );
}

export default PlaceDetailsPage;
