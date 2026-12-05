import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    Compass,
    MapPin,
    UsersRound,
    X,
    Sparkles,
    Plus,
    Search,
    Filter,
    Pencil,
    TrendingUp,
    Timer,
} from 'lucide-react';

import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import { useAuth } from '../../../app/contexts/AuthContext.jsx';

import GuideTripCard from '../components/GuideTripCard.jsx';

// ==========================================
// MOCK TRIPS
// ==========================================

export const MOCK_TRIPS = [
    {
        id: 'trip-cairo',
        title: 'Cairo Historical Tour',
        titleAr: 'جولة القاهرة التاريخية',
        location: 'Cairo',
        locationAr: 'القاهرة',
        date: '2026-12-20',
        tourists: 8,
        duration: 1,
        status: 'upcoming',
        image: '/images/governorates/cairo.jpg',
        imageAlt: 'Cairo',
        imageAltAr: 'القاهرة',
        description: 'Discover Cairo’s remarkable heritage and famous landmarks.',
        descriptionAr: 'اكتشف تاريخ القاهرة العريق وأشهر معالمها.',
    },
    {
        id: 'trip-luxor',
        title: 'Luxor City Tour',
        titleAr: 'جولة مدينة الأقصر',
        location: 'Luxor',
        locationAr: 'الأقصر',
        date: '2026-12-22',
        tourists: 12,
        duration: 2,
        status: 'upcoming',
        image: '/images/governorates/luxor.jpg',
        imageAlt: 'Luxor',
        imageAltAr: 'الأقصر',
        description: 'Explore the ancient history and monuments of Luxor.',
        descriptionAr: 'اكتشف تاريخ الأقصر القديم وآثارها.',
    },
    {
        id: 'trip-giza',
        title: 'Giza Pyramids Experience',
        titleAr: 'مغامرة أهرامات الجيزة',
        location: 'Giza',
        locationAr: 'الجيزة',
        date: '2026-12-24',
        tourists: 15,
        duration: 1,
        status: 'upcoming',
        image: '/images/egypt-pyramids.jpg',
        imageAlt: 'Giza Pyramids',
        imageAltAr: 'أهرامات الجيزة',
        description: 'Visit the Great Pyramids and discover ancient Egyptian history.',
        descriptionAr: 'زر الأهرامات واكتشف تاريخ مصر القديمة.',
    },
    {
        id: 'trip-aswan',
        title: 'Aswan Nile Experience',
        titleAr: 'تجربة النيل في أسوان',
        location: 'Aswan',
        locationAr: 'أسوان',
        date: '2026-11-15',
        tourists: 10,
        duration: 2,
        status: 'completed',
        image: '/images/governorates/aswan.jpg',
        imageAlt: 'Aswan',
        imageAltAr: 'أسوان',
        description: 'Enjoy the peaceful Nile scenery and Nubian culture.',
        descriptionAr: 'استمتع بجمال النيل والثقافة النوبية.',
    },
    {
        id: 'trip-alexandria',
        title: 'Alexandria Coastal Discovery',
        titleAr: 'اكتشاف الإسكندرية الساحلية',
        location: 'Alexandria',
        locationAr: 'الإسكندرية',
        date: '2026-12-26',
        tourists: 6,
        duration: 1,
        status: 'upcoming',
        image: '/images/governorates/alexandria.jpg',
        imageAlt: 'Alexandria',
        imageAltAr: 'الإسكندرية',
        description: 'Discover Alexandria and its beautiful Mediterranean coast.',
        descriptionAr: 'اكتشف الإسكندرية وساحل البحر المتوسط الجميل.',
    },
    {
        id: 'trip-beheira',
        title: 'Beheira Discovery',
        titleAr: 'جولة محافظة البحيرة',
        location: 'Beheira',
        locationAr: 'البحيرة',
        date: '2026-12-27',
        tourists: 5,
        duration: 1,
        status: 'upcoming',
        image: '/images/governorates/beheira.jpg',
        imageAlt: 'Beheira',
        imageAltAr: 'البحيرة',
        description: 'Explore the attractions and local culture of Beheira.',
        descriptionAr: 'اكتشف معالم محافظة البحيرة وثقافتها المحلية.',
    },
    {
        id: 'trip-fayoum',
        title: 'Fayoum Nature Adventure',
        titleAr: 'مغامرة طبيعة الفيوم',
        location: 'Fayoum',
        locationAr: 'الفيوم',
        date: '2026-12-28',
        tourists: 9,
        duration: 1,
        status: 'upcoming',
        image: '/images/governorates/fayoum.jpg',
        imageAlt: 'Fayoum',
        imageAltAr: 'الفيوم',
        description: 'Enjoy the natural beauty and landscapes of Fayoum.',
        descriptionAr: 'استمتع بالطبيعة والمناظر الجميلة في الفيوم.',
    },
    {
        id: 'trip-matrouh',
        title: 'Matrouh Beach Escape',
        titleAr: 'رحلة شواطئ مطروح',
        location: 'Matrouh',
        locationAr: 'مطروح',
        date: '2026-12-29',
        tourists: 7,
        duration: 2,
        status: 'upcoming',
        image: '/images/governorates/matrouh.jpg',
        imageAlt: 'Matrouh',
        imageAltAr: 'مطروح',
        description: 'Discover the beautiful beaches and clear waters of Matrouh.',
        descriptionAr: 'اكتشف شواطئ مطروح الجميلة ومياهها الصافية.',
    },
    {
        id: 'trip-red-sea',
        title: 'Red Sea Adventure',
        titleAr: 'مغامرة البحر الأحمر',
        location: 'Red Sea',
        locationAr: 'البحر الأحمر',
        date: '2026-12-30',
        tourists: 10,
        duration: 2,
        status: 'upcoming',
        image: '/images/governorates/red-sea.jpg',
        imageAlt: 'Red Sea',
        imageAltAr: 'البحر الأحمر',
        description: 'Enjoy the Red Sea coast and its beautiful marine life.',
        descriptionAr: 'استمتع بساحل البحر الأحمر والحياة البحرية الجميلة.',
    },
    {
        id: 'trip-sharqia',
        title: 'Sharqia Cultural Tour',
        titleAr: 'جولة الشرقية الثقافية',
        location: 'Sharqia',
        locationAr: 'الشرقية',
        date: '2026-12-31',
        tourists: 6,
        duration: 1,
        status: 'upcoming',
        image: '/images/governorates/sharqia.jpg',
        imageAlt: 'Sharqia',
        imageAltAr: 'الشرقية',
        description: 'Discover the local heritage and attractions of Sharqia.',
        descriptionAr: 'اكتشف التراث المحلي ومعالم محافظة الشرقية.',
    },
    {
        id: 'trip-south-sinai',
        title: 'South Sinai Adventure',
        titleAr: 'مغامرة جنوب سيناء',
        location: 'South Sinai',
        locationAr: 'جنوب سيناء',
        date: '2027-01-02',
        tourists: 8,
        duration: 3,
        status: 'upcoming',
        image: '/images/governorates/south-sinai.jpg',
        imageAlt: 'South Sinai',
        imageAltAr: 'جنوب سيناء',
        description: 'Explore the mountains, beaches and natural beauty of South Sinai.',
        descriptionAr: 'اكتشف جبال وشواطئ وطبيعة جنوب سيناء.',
    },
    {
        id: 'trip-karnak',
        title: 'Karnak Temple Tour',
        titleAr: 'جولة معبد الكرنك',
        location: 'Karnak Temple, Luxor',
        locationAr: 'معبد الكرنك، الأقصر',
        date: '2026-11-20',
        tourists: 11,
        duration: 1,
        status: 'completed',
        image: '/images/governorates/Grounds,_Karnak_Temple,_Luxor,_LG,_EGY_(48009651747).jpg',
        imageAlt: 'Karnak Temple',
        imageAltAr: 'معبد الكرنك',
        description: 'Explore the magnificent columns and ancient history of Karnak Temple.',
        descriptionAr: 'اكتشف أعمدة معبد الكرنك العظيمة وتاريخه القديم.',
    },
];

// ==========================================
// EMPTY FORM
// ==========================================

const EMPTY_FORM = {
    title: '',
    location: '',
    date: '',
    tourists: '1',
    duration: '1',
    description: '',
};

// ==========================================
// MAIN PAGE
// ==========================================

function GuideTripsPage() {
    const { language } = usePreferences();
    const { user } = useAuth();

    const isArabic = language === 'ar';

    const [trips, setTrips] = useState(MOCK_TRIPS);
    const [activeTab, setActiveTab] = useState('upcoming');
    const [selectedTrip, setSelectedTrip] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();

useEffect(() => {
    const tripId = searchParams.get('trip');

    if (!tripId) return;

    const trip = trips.find(
        (item) => String(item.id) === tripId
    );

    if (trip) {
        setActiveTab(
            trip.status === 'completed' ? 'completed' : 'upcoming'
        );

        setSelectedTrip(trip);
    }
}, [searchParams, trips]);

    const [favorites, setFavorites] = useState([]);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLocation, setSelectedLocation] = useState('all');

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTrip, setEditingTrip] = useState(null);
    const [formData, setFormData] = useState(EMPTY_FORM);


    // ==========================================
    // TRANSLATIONS
    // ==========================================

    const copy = {
        eyebrow: isArabic ? 'رحلتك تبدأ من هنا' : 'YOUR JOURNEY STARTS HERE',
        title: isArabic ? 'رحلاتي كمرشد سياحي' : 'My Guide Trips',
        subtitle: isArabic
            ? 'تابع جولاتك القادمة واسترجع ذكريات الرحلات التي اكتملت.'
            : 'Manage your upcoming adventures and revisit the journeys you have completed.',

        upcoming: isArabic ? 'الرحلات القادمة' : 'Upcoming Trips',
        completed: isArabic ? 'الرحلات المكتملة' : 'Completed Trips',

        allTrips: isArabic ? 'إجمالي الرحلات' : 'Total trips',
        guests: isArabic ? 'إجمالي السياح' : 'Total tourists',

        emptyTitle: isArabic ? 'لا توجد رحلات هنا بعد' : 'No trips here yet',
        emptyText: isArabic
            ? 'عندما تتم إضافة رحلاتك، ستظهر هنا لتتمكن من متابعتها بسهولة.'
            : 'Once trips are added to your schedule, they will appear here.',

        details: isArabic ? 'تفاصيل الرحلة' : 'Trip details',
        date: isArabic ? 'تاريخ الرحلة' : 'Trip date',
        tourists: isArabic ? 'عدد السياح' : 'Tourists',
        duration: isArabic ? 'المدة' : 'Duration',
        days: isArabic ? 'أيام' : 'days',
        status: isArabic ? 'الحالة' : 'Status',

        upcomingStatus: isArabic ? 'قادمة' : 'Upcoming',
        completedStatus: isArabic ? 'مكتملة' : 'Completed',

        close: isArabic ? 'إغلاق' : 'Close',
        addTrip: isArabic ? 'إضافة رحلة جديدة' : 'Add New Trip',
        editTrip: isArabic ? 'تعديل الرحلة' : 'Edit Trip',
        tripName: isArabic ? 'اسم الرحلة' : 'Trip name',
        location: isArabic ? 'المكان' : 'Location',
        chooseDate: isArabic ? 'التاريخ' : 'Date',
        touristCount: isArabic ? 'عدد السياح' : 'Number of tourists',
        durationDays: isArabic ? 'المدة بالأيام' : 'Duration (days)',
        description: isArabic ? 'وصف الرحلة' : 'Trip description',
        saveTrip: isArabic ? 'حفظ الرحلة' : 'Save Trip',
        cancel: isArabic ? 'إلغاء' : 'Cancel',
        search: isArabic ? 'ابحث عن رحلة أو مكان...' : 'Search trips or locations...',
        allLocations: isArabic ? 'كل الأماكن' : 'All locations',
        featured: isArabic ? 'رحلتك القادمة' : 'Your next adventure',
        daysLeft: isArabic ? 'يوم متبقي' : 'days left',
        noResults: isArabic ? 'لا توجد نتائج للبحث' : 'No matching trips found',
        required: isArabic ? 'من فضلك املئي البيانات المطلوبة.' : 'Please fill in all required fields.',
        confirmDelete: isArabic ? 'هل أنت متأكدة من حذف الرحلة؟' : 'Are you sure you want to delete this trip?',
    };

    // ==========================================
    // FILTERED TRIPS
    // ==========================================

    const upcomingTrips = useMemo(
        () => trips.filter((trip) => trip.status === 'upcoming'),
        [trips]
    );

    const completedTrips = useMemo(
        () => trips.filter((trip) => trip.status === 'completed'),
        [trips]
    );

    const totalTourists = trips.reduce(
        (sum, trip) => sum + Number(trip.tourists || 0),
        0
    );

    const locations = [...new Set(trips.map((trip) => trip.location))];

    const currentTrips =
        activeTab === 'upcoming' ? upcomingTrips : completedTrips;

    const visibleTrips = currentTrips.filter((trip) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            trip.title.toLowerCase().includes(search) ||
            trip.location.toLowerCase().includes(search) ||
            trip.titleAr.includes(searchTerm) ||
            trip.locationAr.includes(searchTerm);

        const matchesLocation =
            selectedLocation === 'all' ||
            trip.location === selectedLocation;

        return matchesSearch && matchesLocation;
    });

    const nextTrip = [...upcomingTrips].sort(
        (a, b) => new Date(a.date) - new Date(b.date)
    )[0];

    // ==========================================
    // HELPERS
    // ==========================================

    function formatDate(date) {
        return new Intl.DateTimeFormat(isArabic ? 'ar-EG' : 'en-US', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }).format(new Date(`${date}T12:00:00`));
    }

    function getDaysLeft(date) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const target = new Date(`${date}T00:00:00`);

        return Math.max(
            0,
            Math.ceil((target - today) / (1000 * 60 * 60 * 24))
        );
    }

    function toggleFavorite(tripId) {
        setFavorites((current) =>
            current.includes(tripId)
                ? current.filter((id) => id !== tripId)
                : [...current, tripId]
        );
    }

    function closeTripDetails() {
    setSelectedTrip(null);

    setSearchParams((current) => {
        const params = new URLSearchParams(current);
        params.delete('trip');
        return params;
    }, { replace: true });
}

    // ==========================================
    // ADD / EDIT TRIP
    // ==========================================

    function openAddForm() {
        setEditingTrip(null);
        setFormData(EMPTY_FORM);
        setIsFormOpen(true);
    }

    function openEditForm(trip) {
        setEditingTrip(trip);

        setFormData({
            title: trip.title,
            location: trip.location,
            date: trip.date,
            tourists: String(trip.tourists),
            duration: String(trip.duration),
            description: trip.description,
        });

        setIsFormOpen(true);
    }

    function handleSaveTrip(event) {
        event.preventDefault();

        if (
            !formData.title.trim() ||
            !formData.location.trim() ||
            !formData.date
        ) {
            window.alert(copy.required);
            return;
        }

        if (editingTrip) {
            setTrips((current) =>
                current.map((trip) =>
                    trip.id === editingTrip.id
                        ? {
                              ...trip,
                              title: formData.title,
                              titleAr: formData.title,
                              location: formData.location,
                              locationAr: formData.location,
                              date: formData.date,
                              tourists: Math.max(
                                  1,
                                  Number(formData.tourists) || 1
                              ),
                              duration: Math.max(
                                  1,
                                  Number(formData.duration) || 1
                              ),
                              description: formData.description,
                              descriptionAr: formData.description,
                          }
                        : trip
                )
            );
        } else {
            const newTrip = {
                id: `trip-${Date.now()}`,
                title: formData.title,
                titleAr: formData.title,
                location: formData.location,
                locationAr: formData.location,
                date: formData.date,
                tourists: Math.max(
                    1,
                    Number(formData.tourists) || 1
                ),
                duration: Math.max(
                    1,
                    Number(formData.duration) || 1
                ),
                status: 'upcoming',
                image: '/images/egypt-pyramids.jpg',
                imageAlt: 'Egypt destination',
                imageAltAr: 'وجهة سياحية في مصر',
                description: formData.description,
                descriptionAr: formData.description,
            };

            setTrips((current) => [newTrip, ...current]);
            setActiveTab('upcoming');
        }

        setIsFormOpen(false);
        setEditingTrip(null);
        setFormData(EMPTY_FORM);
    }

    function handleDeleteTrip(trip) {
    if (!window.confirm(copy.confirmDelete)) return;

    const tripId = trip.id;

    setTrips((current) =>
        current.filter((item) => item.id !== tripId)
    );

    setFavorites((current) =>
        current.filter((id) => id !== tripId)
    );

    if (selectedTrip?.id === tripId) {
        setSelectedTrip(null);
    }
}

    // ==========================================
    // STAT CARD
    // ==========================================

    function StatCard({ icon: Icon, label, value, note }) {
        return (
            <div className="flex items-center gap-4 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-4 shadow-sm sm:p-5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--wasla-accent)]/10 text-[var(--wasla-accent)]">
                    <Icon size={23} />
                </span>

                <div>
                    <p className="text-xs font-semibold text-[var(--wasla-muted)]">
                        {label}
                    </p>

                    <p className="mt-0.5 text-2xl font-extrabold text-[var(--wasla-text)]">
                        {String(value).padStart(2, '0')}
                    </p>
                </div>

                {note && (
                    <div className="ms-auto text-end text-xs text-[var(--wasla-muted)]">
                        {note}
                    </div>
                )}
            </div>
        );
    }

    // ==========================================
    // PAGE UI
    // ==========================================

    return (
        <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className="mx-auto w-full max-w-[1440px] space-y-7 pb-8"
        >
            {/* HERO */}

            <section className="relative isolate overflow-hidden rounded-[1.6rem] bg-[var(--wasla-primary-dark)] shadow-[0_16px_42px_var(--wasla-shadow)]">
                <img
                    src="/images/egypt-pyramids.jpg"
                    alt={isArabic ? 'أهرامات الجيزة' : 'Giza'}
                    className="absolute inset-0 -z-20 h-full w-full object-cover"
                />

                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102B40]/95 via-[#102B40]/75 to-[#102B40]/15" />

                <div className="relative flex min-h-[230px] items-center px-6 py-9 sm:px-10 lg:min-h-[255px] lg:px-14">
                    <div className="max-w-2xl text-white">
                        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-orange-200 backdrop-blur-sm">
                            <Sparkles size={14} />
                            {copy.eyebrow}
                        </span>

                        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.7rem]">
                            {copy.title}
                        </h2>

                        <p className="mt-3 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
                            {copy.subtitle}
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-white/80">
                            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
                                {user?.name ||
                                    (isArabic ? 'مرشد WASLA' : 'WASLA Guide')}
                            </span>

                            <span className="h-1 w-1 rounded-full bg-orange-300" />

                            <span>
                                {isArabic
                                    ? 'اكتشف مصر، وشارك حكايتها'
                                    : 'Explore Egypt. Share its story.'}
                            </span>
                        </div>
                    </div>

                    <div className="absolute bottom-5 end-7 hidden h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-white/10 text-orange-200 backdrop-blur-md lg:flex">
                        <Compass size={42} strokeWidth={1.2} />
                    </div>
                </div>
            </section>

            {/* STATISTICS */}

            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <StatCard
                    icon={CalendarDays}
                    label={copy.allTrips}
                    value={trips.length}
                    note={`${upcomingTrips.length} ${copy.upcoming}`}
                />

                <StatCard
                    icon={UsersRound}
                    label={copy.guests}
                    value={totalTourists}
                    note={
                        isArabic
                            ? 'عبر جميع الرحلات'
                            : 'Across all trips'
                    }
                />

                <StatCard
                    icon={TrendingUp}
                    label={copy.completed}
                    value={completedTrips.length}
                    note={`${upcomingTrips.length} ${copy.upcoming}`}
                />
            </section>

            {/* NEXT TRIP */}

            {nextTrip && (
                <section className="overflow-hidden rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-sm">
                    <div className="grid md:grid-cols-2">
                        <div className="relative min-h-[220px]">
                            <img
                                src={nextTrip.image}
                                alt={
                                    isArabic
                                        ? nextTrip.imageAltAr
                                        : nextTrip.imageAlt
                                }
                                className="absolute inset-0 h-full w-full object-cover"
                            />

                            <span className="absolute start-4 top-4 rounded-full bg-[var(--wasla-accent)] px-3 py-1.5 text-xs font-bold text-white">
                                {copy.featured}
                            </span>
                        </div>

                        <div className="flex flex-col justify-center p-6 sm:p-8">
                            <p className="text-xs font-bold uppercase tracking-wider text-[var(--wasla-accent)]">
                                {copy.featured}
                            </p>

                            <h3 className="mt-2 text-2xl font-extrabold text-[var(--wasla-text)]">
                                {isArabic
                                    ? nextTrip.titleAr
                                    : nextTrip.title}
                            </h3>

                            <p className="mt-2 flex items-center gap-2 text-sm text-[var(--wasla-muted)]">
                                <MapPin size={16} />
                                {isArabic
                                    ? nextTrip.locationAr
                                    : nextTrip.location}
                            </p>

                            <div className="mt-5 flex flex-wrap gap-4 text-sm text-[var(--wasla-muted)]">
                                <span className="flex items-center gap-2">
                                    <CalendarDays size={16} />
                                    {formatDate(nextTrip.date)}
                                </span>

                                <span className="flex items-center gap-2">
                                    <UsersRound size={16} />
                                    {nextTrip.tourists} {copy.tourists}
                                </span>
                            </div>

                            <p className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--wasla-accent)]">
                                <Timer size={17} />
                                {getDaysLeft(nextTrip.date)} {copy.daysLeft}
                            </p>
                        </div>
                    </div>
                </section>
            )}

            {/* TRIPS HEADER */}

            <section>
                <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                    <div>
                        <p className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--wasla-accent)]">
                            {isArabic ? 'إدارة جدولك' : 'YOUR SCHEDULE'}
                        </p>

                        <h2 className="text-2xl font-extrabold text-[var(--wasla-text)]">
                            {isArabic
                                ? 'نظرة عامة على الرحلات'
                                : 'Your trip collection'}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={openAddForm}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--wasla-accent)] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
                    >
                        <Plus size={18} />
                        {copy.addTrip}
                    </button>
                </div>

                {/* SEARCH AND FILTER */}

                <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="relative">
                        <Search
                            size={18}
                            className="absolute start-4 top-1/2 -translate-y-1/2 text-[var(--wasla-muted)]"
                        />

                        <input
                            type="search"
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                            placeholder={copy.search}
                            className="w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] py-3 pe-4 ps-11 text-sm text-[var(--wasla-text)] outline-none focus:border-[var(--wasla-accent)]"
                        />
                    </div>

                   <div className="relative">
    <Filter
        size={17}
        className="absolute start-4 top-1/2 -translate-y-1/2 text-[var(--wasla-muted)] pointer-events-none"
    />

    <select
        value={selectedLocation}
        onChange={(event) =>
            setSelectedLocation(event.target.value)
        }
        className="w-full appearance-none rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] py-3 pe-10 ps-11 text-sm text-[var(--wasla-text)] outline-none transition focus:border-[var(--wasla-accent)] focus:ring-2 focus:ring-[var(--wasla-accent)]/20"
    >
        <option value="all">
            {copy.allLocations}
        </option>

        {locations.map((location) => (
            <option key={location} value={location}>
                {isArabic
                    ? trips.find(
                          (trip) => trip.location === location
                      )?.locationAr
                    : location}
            </option>
        ))}
    </select>

    <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-[var(--wasla-muted)]">
        ▼
    </span>
</div>
                </div>

                {/* TABS */}

                <div
                    className="mb-5 inline-flex w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-1 sm:w-auto"
                    role="tablist"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'upcoming'}
                        onClick={() => setActiveTab('upcoming')}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition sm:flex-none ${
                            activeTab === 'upcoming'
                                ? 'bg-[var(--wasla-accent)] text-white shadow-sm'
                                : 'text-[var(--wasla-muted)] hover:bg-[var(--wasla-surface-alt)]'
                        }`}
                    >
                        <Clock3 size={16} />
                        {copy.upcoming}

                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px]">
                            {upcomingTrips.length}
                        </span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'completed'}
                        onClick={() => setActiveTab('completed')}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition sm:flex-none ${
                            activeTab === 'completed'
                                ? 'bg-[var(--wasla-primary)] text-white shadow-sm'
                                : 'text-[var(--wasla-muted)] hover:bg-[var(--wasla-surface-alt)]'
                        }`}
                    >
                        <CheckCircle2 size={16} />
                        {copy.completed}

                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px]">
                            {completedTrips.length}
                        </span>
                    </button>
                </div>

                {/* TRIP CARDS */}

                {visibleTrips.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {visibleTrips.map((trip) => (
                            <GuideTripCard
                                key={trip.id}
                                trip={trip}
                                language={language}
                                isFavorite={favorites.includes(trip.id)}
                                onToggleFavorite={toggleFavorite}
                                onViewDetails={setSelectedTrip}
                                onEdit={openEditForm}
                                onDelete={handleDeleteTrip}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="relative overflow-hidden rounded-[1.5rem] border border-dashed border-[var(--wasla-border-strong)] bg-[var(--wasla-surface)] px-6 py-16 text-center">
                        <div className="relative mx-auto mb-5 grid h-20 w-20 place-items-center rounded-[1.7rem] bg-[var(--wasla-primary)]/10 text-[var(--wasla-primary)]">
                            <Compass size={39} strokeWidth={1.4} />

                            <span className="absolute -end-2 -top-2 grid h-8 w-8 place-items-center rounded-full bg-[var(--wasla-accent)] text-white">
                                <Sparkles size={15} />
                            </span>
                        </div>

                        <h3 className="text-xl font-extrabold text-[var(--wasla-text)]">
                            {searchTerm || selectedLocation !== 'all'
                                ? copy.noResults
                                : copy.emptyTitle}
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[var(--wasla-muted)]">
                            {copy.emptyText}
                        </p>
                    </div>
                )}
            </section>

                      {/* ADD / EDIT MODAL */}

            {isFormOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-slate-950/65 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={handleSaveTrip}
                       className="my-auto w-full max-w-2xl space-y-5 rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-6 shadow-2xl sm:p-8"
                    >
                        {/* HEADER */}

                        <div className="relative overflow-hidden rounded-2xl bg-[var(--wasla-primary-dark)] p-5 sm:p-6">
    <div className="absolute -end-8 -top-10 h-32 w-32 rounded-full bg-white/5" />
    <div className="absolute -bottom-12 start-20 h-32 w-32 rounded-full bg-white/5" />

    <div className="relative flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/15 text-orange-200">
                {editingTrip ? <Pencil size={23} /> : <Plus size={23} />}
            </div>

            <div className="min-w-0">
                <p className="mb-1 text-xs font-bold tracking-wider text-orange-200">
                    {isArabic ? 'إدارة الرحلات' : 'TRIP MANAGEMENT'}
                </p>

                <h3 className="text-xl font-extrabold text-white sm:text-2xl">
                    {editingTrip ? copy.editTrip : copy.addTrip}
                </h3>

                <p className="mt-1 text-xs text-white/70">
                    {editingTrip
                        ? isArabic
                            ? 'حدّث بيانات رحلتك بسهولة'
                            : 'Update your trip information'
                        : isArabic
                            ? 'أضف رحلة جديدة وشاركها مع السياح'
                            : 'Create a new trip and share it with tourists'}
                </p>
            </div>
        </div>

        <button
            type="button"
            onClick={() => setIsFormOpen(false)}
            aria-label={copy.close}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
        >
            <X size={19} />
        </button>
    </div>
</div>

                        {/* FORM FIELDS */}

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            <FormField label={copy.tripName} required>
                                <input
                                    required
                                    value={formData.title}
                                    onChange={(event) =>
                                        setFormData({
                                            ...formData,
                                            title: event.target.value,
                                        })
                                    }
                                    className="form-input w-full min-w-0"
                                />
                            </FormField>

                            <FormField label={copy.location} required>
                                <input
                                    required
                                    value={formData.location}
                                    onChange={(event) =>
                                        setFormData({
                                            ...formData,
                                            location: event.target.value,
                                        })
                                    }
                                    className="form-input w-full min-w-0"
                                />
                            </FormField>

                            <FormField label={copy.chooseDate} required>
                                <input
                                    required
                                    type="date"
                                    value={formData.date}
                                    onChange={(event) =>
                                        setFormData({
                                            ...formData,
                                            date: event.target.value,
                                        })
                                    }
                                    className="form-input w-full min-w-0"
                                />
                            </FormField>

                            <FormField label={copy.touristCount}>
                                <input
                                    type="number"
                                    min="1"
                                    value={formData.tourists}
                                    onChange={(event) =>
                                        setFormData({
                                            ...formData,
                                            tourists: event.target.value,
                                        })
                                    }
                                    className="form-input w-full min-w-0"
                                />
                            </FormField>

                            <FormField label={copy.durationDays}>
                                <input
                                    type="number"
                                    min="1"
                                    value={formData.duration}
                                    onChange={(event) =>
                                        setFormData({
                                            ...formData,
                                            duration: event.target.value,
                                        })
                                    }
                                    className="form-input w-full min-w-0"
                                />
                            </FormField>

                            {/* DESCRIPTION */}

                            <div className="min-w-0 sm:col-span-2">
                                <FormField label={copy.description}>
                                    <textarea
                                        rows="4"
                                        value={formData.description}
                                        onChange={(event) =>
                                            setFormData({
                                                ...formData,
                                                description: event.target.value,
                                            })
                                        }
                                        className="form-input w-full min-w-0 resize-none"
                                    />
                                </FormField>
                            </div>

                        </div>

                        {/* ACTION BUTTONS */}

                        <div className="flex flex-col-reverse gap-3 border-t border-[var(--wasla-border)] pt-5 sm:flex-row sm:justify-end">

                            <button
                                type="button"
                                onClick={() => setIsFormOpen(false)}
                                className="rounded-xl border border-[var(--wasla-border)] px-6 py-3 text-sm font-bold text-[var(--wasla-text)] transition hover:bg-[var(--wasla-surface-alt)]"
                            >
                                {copy.cancel}
                            </button>

                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--wasla-primary)] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--wasla-primary-dark)] hover:shadow-md"
                            >
                                <CheckCircle2 size={17} />
                                {copy.saveTrip}
                            </button>

                        </div>
                    </form>
                </div>
            )}

            {/* TRIP DETAILS MODAL */}

            {selectedTrip && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/65 p-4 backdrop-blur-sm"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedTrip(null);
                        }
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="trip-dialog-title"
                        className="my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-2xl"
                    >
                        <div className="relative h-52">
                            <img
                                src={selectedTrip.image}
                                alt={
                                    isArabic
                                        ? selectedTrip.imageAltAr
                                        : selectedTrip.imageAlt
                                }
                                className="h-full w-full object-cover"
                            />

                            <button
                                type="button"
                                onClick={closeTripDetails}
                                aria-label={copy.close}
                                className="absolute end-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-slate-950/50 text-white backdrop-blur"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="space-y-5 p-6">
                            <div>
                                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[var(--wasla-accent)]">
                                    {copy.details}
                                </p>

                                <h3
                                    id="trip-dialog-title"
                                    className="text-2xl font-extrabold text-[var(--wasla-text)]"
                                >
                                    {isArabic
                                        ? selectedTrip.titleAr
                                        : selectedTrip.title}
                                </h3>

                                <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--wasla-muted)]">
                                    <MapPin size={15} />
                                    {isArabic
                                        ? selectedTrip.locationAr
                                        : selectedTrip.location}
                                </p>
                            </div>

                            <p className="text-sm leading-7 text-[var(--wasla-muted)]">
                                {isArabic
                                    ? selectedTrip.descriptionAr
                                    : selectedTrip.description}
                            </p>

                            <div className="grid grid-cols-2 gap-3">
                                <Detail
                                    label={copy.date}
                                    value={formatDate(selectedTrip.date)}
                                />

                                <Detail
                                    label={copy.tourists}
                                    value={selectedTrip.tourists}
                                />

                                <Detail
                                    label={copy.duration}
                                    value={`${selectedTrip.duration} ${copy.days}`}
                                />

                                <Detail
                                    label={copy.status}
                                    value={
                                        selectedTrip.status === 'completed'
                                            ? copy.completedStatus
                                            : copy.upcomingStatus
                                    }
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={closeTripDetails}
                                    className="flex-1 rounded-xl border border-[var(--wasla-border)] px-4 py-3 text-sm font-bold text-[var(--wasla-text)]"
                                >
                                    {copy.close}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        const trip = selectedTrip;
                                        closeTripDetails();
                                        openEditForm(trip);
                                    }}
                                    className="flex-1 rounded-xl bg-[var(--wasla-primary)] px-4 py-3 text-sm font-bold text-white"
                                >
                                    <Pencil
                                        size={15}
                                        className="me-1 inline"
                                    />
                                    {copy.editTrip}
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

// ==========================================
// FORM FIELD COMPONENT
// ==========================================

function FormField({ label, required, children }) {
    return (
        <label className="block space-y-1 text-sm font-semibold text-[var(--wasla-text)]">
            <span>
                {label}
                {required && (
                    <span className="ms-1 text-red-500">*</span>
                )}
            </span>

            {children}
        </label>
    );
}

// ==========================================
// DETAIL COMPONENT
// ==========================================

function Detail({ label, value }) {
    return (
        <div className="rounded-xl bg-[var(--wasla-surface-alt)] p-3">
            <p className="text-[11px] font-semibold text-[var(--wasla-muted)]">
                {label}
            </p>

            <p className="mt-1 text-sm font-bold text-[var(--wasla-text)]">
                {value}
            </p>
        </div>
    );
}

export default GuideTripsPage;