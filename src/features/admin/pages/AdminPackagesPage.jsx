
import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Package,
    Star,
    TrendingUp,
    X,
    Save,
    ChevronLeft,
    ChevronRight,
    MapPin,
    CalendarDays,
    SlidersHorizontal,
} from "lucide-react";

import { usePreferences } from "../../../app/contexts/PreferencesContext";
import AdminPackageCard from "../components/AdminPackageCard";

import {
    getAdminPackages,
    addAdminPackage,
    updateAdminPackage,
    deleteAdminPackage,
} from "../services/adminPackagesService";

const emptyForm = {
    nameEn: "",
    nameAr: "",
    locationEn: "",
    locationAr: "",
    days: 1,
    price: "",
    tags: ["day"],
    gov: "cairo",
    popular: false,
    image: "",
    placesEn: [],
    placesAr: [],
    includes: ["transport", "guide"],
};

const governorates = [
    { value: "giza", en: "Giza", ar: "الجيزة" },
    { value: "luxor", en: "Luxor", ar: "الأقصر" },
    { value: "aswan", en: "Aswan", ar: "أسوان" },
    { value: "cairo", en: "Cairo", ar: "القاهرة" },
    { value: "redsea", en: "Red Sea", ar: "البحر الأحمر" },
    { value: "sinai", en: "South Sinai", ar: "جنوب سيناء" },
    { value: "alexandria", en: "Alexandria", ar: "الإسكندرية" },
    { value: "fayoum", en: "Fayoum", ar: "الفيوم" },
    { value: "matrouh", en: "Matrouh", ar: "مطروح" },
];

const tagOptions = [
    { value: "day", en: "Day Trip", ar: "رحلة يوم واحد" },
    { value: "multi", en: "Multi-Day", ar: "متعددة الأيام" },
    { value: "cultural", en: "Cultural", ar: "ثقافية" },
    { value: "adventure", en: "Adventure", ar: "مغامرات" },
];

const serviceOptions = [
    { value: "hotel", en: "Accommodation", ar: "إقامة فندقية" },
    { value: "transport", en: "Transportation", ar: "مواصلات" },
    { value: "guide", en: "Guided Tours", ar: "مرشد سياحي" },
    { value: "breakfast", en: "Meals", ar: "وجبات" },
    { value: "tickets", en: "Entry Tickets", ar: "تذاكر الدخول" },
];

export default function AdminPackagesPage() {
    const { language } = usePreferences();
    const isArabic = language === "ar";

    const [packages, setPackages] = useState(() => getAdminPackages());
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(9);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const [placesEnText, setPlacesEnText] = useState("");
    const [placesArText, setPlacesArText] = useState("");

    const [message, setMessage] = useState("");

    const text = {
        title: isArabic ? "إدارة الباقات" : "Packages Management",
        subtitle: isArabic
            ? "إدارة وتنظيم الرحلات والباقات السياحية"
            : "Manage and organize tourism packages",
        add: isArabic ? "إضافة باقة" : "Add Package",
        total: isArabic ? "إجمالي الباقات" : "Total Packages",
        popular: isArabic ? "الأكثر شعبية" : "Popular Packages",
        average: isArabic ? "متوسط الأسعار" : "Average Price",
        search: isArabic ? "ابحث عن باقة..." : "Search packages...",
        all: isArabic ? "كل الباقات" : "All Packages",
        popularFilter: isArabic ? "الأكثر شعبية" : "Popular",
        normalFilter: isArabic ? "العادية" : "Standard",
        empty: isArabic ? "لا توجد باقات مطابقة" : "No packages found",
        emptyHint: isArabic
            ? "جربي تغيير كلمات البحث أو الفلتر"
            : "Try changing your search or filter",
        addTitle: isArabic ? "إضافة باقة جديدة" : "Add New Package",
        editTitle: isArabic ? "تعديل الباقة" : "Edit Package",
        nameEn: isArabic ? "اسم الباقة بالإنجليزية" : "Package Name (English)",
        nameAr: isArabic ? "اسم الباقة بالعربية" : "Package Name (Arabic)",
        locationEn: isArabic ? "الموقع بالإنجليزية" : "Location (English)",
        locationAr: isArabic ? "الموقع بالعربية" : "Location (Arabic)",
        governorate: isArabic ? "المحافظة" : "Governorate",
        days: isArabic ? "عدد الأيام" : "Number of Days",
        price: isArabic ? "السعر بالجنيه" : "Price (EGP)",
        image: isArabic ? "رابط صورة الباقة" : "Package Image URL",
        tags: isArabic ? "تصنيف الباقة" : "Package Categories",
        services: isArabic ? "الخدمات المتضمنة" : "Included Services",
        placesEn: isArabic
            ? "الأماكن بالإنجليزية (كل مكان في سطر)"
            : "Places (English, one per line)",
        placesAr: isArabic
            ? "الأماكن بالعربية (كل مكان في سطر)"
            : "Places (Arabic, one per line)",
        save: isArabic ? "حفظ الباقة" : "Save Package",
        cancel: isArabic ? "إلغاء" : "Cancel",
        required: isArabic
            ? "من فضلك املي الحقول المطلوبة"
            : "Please fill in the required fields",
        saved: isArabic ? "تم حفظ الباقة بنجاح" : "Package saved successfully",
        deleted: isArabic ? "تم حذف الباقة بنجاح" : "Package deleted successfully",
        deleteConfirm: isArabic
            ? "هل أنت متأكدة من حذف هذه الباقة؟"
            : "Are you sure you want to delete this package?",
        saveError: isArabic ? "تعذر حفظ البيانات" : "Failed to save data",
        items: isArabic ? "عنصر في الصفحة" : "Items per page",
        previous: isArabic ? "السابق" : "Previous",
        next: isArabic ? "التالي" : "Next",
        page: isArabic ? "صفحة" : "Page",
        of: isArabic ? "من" : "of",
        popularLabel: isArabic ? "باقة مشهورة" : "Popular package",
        results: isArabic ? "نتيجة" : "results",
    };

    const stats = useMemo(() => {
        const total = packages.length;
        const popularCount = packages.filter((item) => item.popular).length;
        const averagePrice = total
            ? Math.round(
                packages.reduce((sum, item) => sum + Number(item.price || 0), 0) /
                total
            )
            : 0;

        return { total, popularCount, averagePrice };
    }, [packages]);

    const filteredPackages = useMemo(() => {
        return packages.filter((item) => {
            const searchValue = search.trim().toLowerCase();

            const matchesSearch =
                !searchValue ||
                [
                    item.nameEn,
                    item.nameAr,
                    item.locationEn,
                    item.locationAr,
                ].some((value) =>
                    String(value || "").toLowerCase().includes(searchValue)
                );

            const matchesFilter =
                filter === "all" ||
                (filter === "popular" && item.popular) ||
                (filter === "normal" && !item.popular);

            return matchesSearch && matchesFilter;
        });
    }, [packages, search, filter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredPackages.length / itemsPerPage)
    );

    const paginatedPackages = filteredPackages.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [search, filter, itemsPerPage]);

    const openAddModal = () => {
        setEditingId(null);
        setForm(emptyForm);
        setPlacesEnText("");
        setPlacesArText("");
        setIsModalOpen(true);
        setMessage("");
    };

    const openEditModal = (item) => {
        setEditingId(item.id);

        setForm({
            ...emptyForm,
            ...item,
            tags: Array.isArray(item.tags) ? item.tags : [],
            includes: Array.isArray(item.includes) ? item.includes : [],
        });

        setPlacesEnText((item.placesEn || []).join("\n"));
        setPlacesArText((item.placesAr || []).join("\n"));

        setIsModalOpen(true);
        setMessage("");
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
    };

    const updateField = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const toggleArrayValue = (field, value) => {
        setForm((previous) => {
            const current = previous[field] || [];

            return {
                ...previous,
                [field]: current.includes(value)
                    ? current.filter((item) => item !== value)
                    : [...current, value],
            };
        });
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (
            !form.nameEn.trim() ||
            !form.nameAr.trim() ||
            !form.locationEn.trim() ||
            !form.locationAr.trim() ||
            !form.price ||
            Number(form.price) <= 0 ||
            !form.days ||
            Number(form.days) <= 0
        ) {
            setMessage(text.required);
            return;
        }

        const packageData = {
            ...form,
            days: Number(form.days),
            price: Number(form.price),
            placesEn: placesEnText
                .split("\n")
                .map((place) => place.trim())
                .filter(Boolean),
            placesAr: placesArText
                .split("\n")
                .map((place) => place.trim())
                .filter(Boolean),
            image: form.image.trim(),
        };

        const result = editingId
            ? updateAdminPackage(editingId, packageData)
            : addAdminPackage(packageData);

        if (!result) {
            setMessage(text.saveError);
            return;
        }

        setPackages(getAdminPackages());
        setMessage(text.saved);
        closeModal();
    };

    const handleDelete = (item) => {
        if (!window.confirm(text.deleteConfirm)) return;

        const success = deleteAdminPackage(item.id);

        if (success) {
            setPackages(getAdminPackages());
            setMessage(text.deleted);
        } else {
            setMessage(text.saveError);
        }
    };

    const handleTogglePopular = (item) => {
        const result = updateAdminPackage(item.id, {
            popular: !item.popular,
        });

        if (result) {
            setPackages(getAdminPackages());
        } else {
            setMessage(text.saveError);
        }
    };

    const inputClass =
        "w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-4 py-3 text-sm text-[var(--wasla-text)] outline-none transition placeholder:text-[var(--wasla-text-light)] focus:border-[var(--wasla-accent)] focus:ring-4 focus:ring-[var(--wasla-accent)]/10";

    const labelClass =
        "mb-2 block text-sm font-bold text-[var(--wasla-primary)]";

    return (
        <div
            className="min-h-full space-y-7 bg-[var(--wasla-background)] p-4 md:p-7"
            dir={isArabic ? "rtl" : "ltr"}
        >
            {/* Header */}
            <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm md:flex-row md:items-center md:p-6">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--wasla-accent)]">
                        <span className="h-2 w-2 rounded-full bg-[var(--wasla-accent)]" />
                        WASLA ADMIN
                    </div>

                    <h1 className="text-2xl font-extrabold text-[var(--wasla-primary)] md:text-3xl">
                        {text.title}
                    </h1>

                    <p className="mt-2 text-sm text-[var(--wasla-muted)]">
                        {text.subtitle}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--wasla-accent)] px-5 py-3 font-bold text-white shadow-lg shadow-[var(--wasla-accent)]/20 transition hover:-translate-y-0.5 hover:bg-[var(--wasla-accent-dark)]"
                >
                    <Plus size={19} />
                    {text.add}
                </button>
            </div>

            {/* Message */}
            {message && (
                <div className="flex items-center justify-between rounded-xl border border-[var(--wasla-accent)]/25 bg-[var(--wasla-accent-soft)] px-4 py-3 text-sm font-semibold text-[var(--wasla-accent-dark)]">
                    <span>{message}</span>
                    <button
                        type="button"
                        onClick={() => setMessage("")}
                        aria-label="Close message"
                        className="rounded-lg p-1 transition hover:bg-[var(--wasla-accent)]/10"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="group rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-[var(--wasla-muted)]">
                                {text.total}
                            </p>
                            <p className="mt-3 text-3xl font-extrabold text-[var(--wasla-primary)]">
                                {stats.total.toLocaleString(
                                    isArabic ? "ar-EG" : "en-US"
                                )}
                            </p>
                            <p className="mt-1 text-xs font-medium text-[var(--wasla-success)]">
                                {isArabic ? "كل الباقات المسجلة" : "All registered packages"}
                            </p>
                        </div>

                        <div className="rounded-2xl bg-[var(--wasla-primary-soft)] p-4 text-[var(--wasla-primary)] transition group-hover:bg-[var(--wasla-primary)] group-hover:text-white">
                            <Package size={27} />
                        </div>
                    </div>
                </div>

                <div className="group rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-[var(--wasla-muted)]">
                                {text.popular}
                            </p>
                            <p className="mt-3 text-3xl font-extrabold text-[var(--wasla-accent-dark)]">
                                {stats.popularCount.toLocaleString(
                                    isArabic ? "ar-EG" : "en-US"
                                )}
                            </p>
                            <p className="mt-1 text-xs font-medium text-[var(--wasla-accent)]">
                                {isArabic ? "باقات مميزة" : "Featured packages"}
                            </p>
                        </div>

                        <div className="rounded-2xl bg-[var(--wasla-accent-soft)] p-4 text-[var(--wasla-accent)] transition group-hover:bg-[var(--wasla-accent)] group-hover:text-white">
                            <Star size={27} />
                        </div>
                    </div>
                </div>

                <div className="group rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:col-span-2 xl:col-span-1">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-[var(--wasla-muted)]">
                                {text.average}
                            </p>
                            <p className="mt-3 text-3xl font-extrabold text-[var(--wasla-success)]">
                                {stats.averagePrice.toLocaleString(
                                    isArabic ? "ar-EG" : "en-US"
                                )}
                                <span className="ms-1 text-sm font-bold">
                                    {isArabic ? "ج.م" : "EGP"}
                                </span>
                            </p>
                            <p className="mt-1 text-xs font-medium text-[var(--wasla-success)]">
                                {isArabic ? "متوسط سعر الباقات" : "Average package cost"}
                            </p>
                        </div>

                        <div className="rounded-2xl bg-[var(--wasla-success-soft)] p-4 text-[var(--wasla-success)] transition group-hover:bg-[var(--wasla-success)] group-hover:text-white">
                            <TrendingUp size={27} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and filters */}
            <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-4 shadow-sm md:p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-bold text-[var(--wasla-primary)]">
                    <SlidersHorizontal size={18} className="text-[var(--wasla-accent)]" />
                    {isArabic ? "البحث والتصفية" : "Search & Filters"}
                </div>

                <div className="flex flex-col gap-3 lg:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={19}
                            className={`absolute top-1/2 -translate-y-1/2 text-[var(--wasla-text-light)] ${isArabic ? "right-4" : "left-4"
                                }`}
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={text.search}
                            className={`${inputClass} ${isArabic ? "pr-11" : "pl-11"
                                }`}
                        />
                    </div>

                    <select
                        value={filter}
                        onChange={(event) => setFilter(event.target.value)}
                        className={`${inputClass} lg:w-52`}
                    >
                        <option value="all">{text.all}</option>
                        <option value="popular">{text.popularFilter}</option>
                        <option value="normal">{text.normalFilter}</option>
                    </select>

                    <select
                        value={itemsPerPage}
                        onChange={(event) =>
                            setItemsPerPage(Number(event.target.value))
                        }
                        className={`${inputClass} lg:w-44`}
                        aria-label={text.items}
                    >
                        <option value={9}>9 {isArabic ? "باقات" : "packages"}</option>
                        <option value={12}>12 {isArabic ? "باقة" : "packages"}</option>
                        <option value={18}>18 {isArabic ? "باقة" : "packages"}</option>
                    </select>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 text-xs font-semibold text-[var(--wasla-muted)]">
                    <span>
                        {filteredPackages.length.toLocaleString(
                            isArabic ? "ar-EG" : "en-US"
                        )}{" "}
                        {text.results}
                    </span>

                    {(search || filter !== "all") && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearch("");
                                setFilter("all");
                            }}
                            className="font-bold text-[var(--wasla-accent)] transition hover:text-[var(--wasla-accent-dark)]"
                        >
                            {isArabic ? "مسح الفلاتر" : "Clear filters"}
                        </button>
                    )}
                </div>
            </div>

            {/* Packages grid */}
            {paginatedPackages.length ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {paginatedPackages.map((item) => (
                        <AdminPackageCard
                            key={item.id}
                            packageItem={item}
                            language={language}
                            onEdit={openEditModal}
                            onDelete={handleDelete}
                            onTogglePopular={handleTogglePopular}
                        />
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border-2 border-dashed border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-4 py-16 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--wasla-primary-soft)] text-[var(--wasla-primary)]">
                        <Package size={32} />
                    </div>

                    <p className="font-extrabold text-[var(--wasla-primary)]">
                        {text.empty}
                    </p>

                    <p className="mt-2 text-sm text-[var(--wasla-muted)]">
                        {text.emptyHint}
                    </p>
                </div>
            )}

            {/* Pagination */}
            {filteredPackages.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-4 shadow-sm">
                    <p className="text-sm font-semibold text-[var(--wasla-muted)]">
                        {text.page}{" "}
                        <span className="font-extrabold text-[var(--wasla-primary)]">
                            {currentPage}
                        </span>{" "}
                        {text.of}{" "}
                        <span className="font-extrabold text-[var(--wasla-primary)]">
                            {totalPages}
                        </span>
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((page) => page - 1)}
                            className="rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-2.5 text-[var(--wasla-primary)] transition hover:border-[var(--wasla-accent)] hover:bg-[var(--wasla-accent-soft)] disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label={text.previous}
                        >
                            {isArabic ? (
                                <ChevronRight size={18} />
                            ) : (
                                <ChevronLeft size={18} />
                            )}
                        </button>

                        <span className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-[var(--wasla-primary)] px-3 text-sm font-extrabold text-white">
                            {currentPage}
                        </span>

                        <button
                            type="button"
                            disabled={currentPage >= totalPages}
                            onClick={() => setCurrentPage((page) => page + 1)}
                            className="rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-2.5 text-[var(--wasla-primary)] transition hover:border-[var(--wasla-accent)] hover:bg-[var(--wasla-accent-soft)] disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label={text.next}
                        >
                            {isArabic ? (
                                <ChevronLeft size={18} />
                            ) : (
                                <ChevronRight size={18} />
                            )}
                        </button>
                    </div>
                </div>
            )}

            {/* Add / Edit Modal */}
            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--wasla-primary-dark)]/70 p-3 backdrop-blur-sm md:p-6"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeModal();
                    }}
                >
                    <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-2xl">
                        {/* Modal Header */}
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5">
                            <div>
                                <p className="mb-1 text-xs font-bold text-[var(--wasla-accent)]">
                                    WASLA ADMIN
                                </p>

                                <h2 className="text-xl font-extrabold text-[var(--wasla-primary)]">
                                    {editingId ? text.editTitle : text.addTitle}
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-xl bg-[var(--wasla-surface-alt)] p-2 text-[var(--wasla-primary)] transition hover:bg-[var(--wasla-danger-soft)] hover:text-[var(--wasla-danger)]"
                                aria-label="Close"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6 p-5">
                            {/* Basic Information */}
                            <div>
                                <div className="mb-4 flex items-center gap-2 border-b border-[var(--wasla-border)] pb-3">
                                    <Package size={18} className="text-[var(--wasla-accent)]" />
                                    <h3 className="font-extrabold text-[var(--wasla-primary)]">
                                        {isArabic ? "المعلومات الأساسية" : "Basic Information"}
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div>
                                        <label className={labelClass}>{text.nameEn}</label>
                                        <input
                                            className={inputClass}
                                            value={form.nameEn}
                                            onChange={(e) => updateField("nameEn", e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>{text.nameAr}</label>
                                        <input
                                            className={inputClass}
                                            value={form.nameAr}
                                            onChange={(e) => updateField("nameAr", e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>{text.locationEn}</label>
                                        <input
                                            className={inputClass}
                                            value={form.locationEn}
                                            onChange={(e) => updateField("locationEn", e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>{text.locationAr}</label>
                                        <input
                                            className={inputClass}
                                            value={form.locationAr}
                                            onChange={(e) => updateField("locationAr", e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>{text.governorate}</label>
                                        <select
                                            className={inputClass}
                                            value={form.gov}
                                            onChange={(e) => updateField("gov", e.target.value)}
                                        >
                                            {governorates.map((gov) => (
                                                <option key={gov.value} value={gov.value}>
                                                    {isArabic ? gov.ar : gov.en}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className={labelClass}>{text.image}</label>
                                        <input
                                            type="url"
                                            className={inputClass}
                                            value={form.image || ""}
                                            onChange={(e) => updateField("image", e.target.value)}
                                            placeholder="https://..."
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>{text.days}</label>
                                        <input
                                            type="number"
                                            min="1"
                                            className={inputClass}
                                            value={form.days}
                                            onChange={(e) => updateField("days", e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>{text.price}</label>
                                        <input
                                            type="number"
                                            min="1"
                                            className={inputClass}
                                            value={form.price}
                                            onChange={(e) => updateField("price", e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Categories */}
                            <div>
                                <p className={labelClass}>{text.tags}</p>

                                <div className="flex flex-wrap gap-3">
                                    {tagOptions.map((tag) => (
                                        <label
                                            key={tag.value}
                                            className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${form.tags.includes(tag.value)
                                                    ? "border-[var(--wasla-accent)] bg-[var(--wasla-accent-soft)] text-[var(--wasla-accent-dark)]"
                                                    : "border-[var(--wasla-border)] bg-[var(--wasla-surface)] text-[var(--wasla-text-secondary)] hover:border-[var(--wasla-accent)]/50"
                                                }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={form.tags.includes(tag.value)}
                                                onChange={() => toggleArrayValue("tags", tag.value)}
                                                className="accent-[var(--wasla-accent)]"
                                            />
                                            {isArabic ? tag.ar : tag.en}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Included services */}
                            <div>
                                <p className={labelClass}>{text.services}</p>

                                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                                    {serviceOptions.map((service) => (
                                        <label
                                            key={service.value}
                                            className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${form.includes.includes(service.value)
                                                    ? "border-[var(--wasla-primary)]/30 bg-[var(--wasla-primary-soft)] text-[var(--wasla-primary)]"
                                                    : "border-[var(--wasla-border)] bg-[var(--wasla-surface)] text-[var(--wasla-text-secondary)] hover:border-[var(--wasla-primary)]/30"
                                                }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={form.includes.includes(service.value)}
                                                onChange={() =>
                                                    toggleArrayValue("includes", service.value)
                                                }
                                                className="accent-[var(--wasla-primary)]"
                                            />
                                            {isArabic ? service.ar : service.en}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Places */}
                            <div>
                                <div className="mb-4 flex items-center gap-2 border-b border-[var(--wasla-border)] pb-3">
                                    <MapPin size={18} className="text-[var(--wasla-accent)]" />
                                    <h3 className="font-extrabold text-[var(--wasla-primary)]">
                                        {isArabic ? "الأماكن السياحية" : "Tourist Places"}
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div>
                                        <label className={labelClass}>{text.placesEn}</label>
                                        <textarea
                                            rows={5}
                                            className={inputClass}
                                            value={placesEnText}
                                            onChange={(e) => setPlacesEnText(e.target.value)}
                                            placeholder={"The Pyramids\nThe Sphinx"}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>{text.placesAr}</label>
                                        <textarea
                                            rows={5}
                                            className={inputClass}
                                            value={placesArText}
                                            onChange={(e) => setPlacesArText(e.target.value)}
                                            placeholder={"الأهرامات\nأبو الهول"}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Popular */}
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-accent-soft)] p-4 text-sm font-bold text-[var(--wasla-accent-dark)]">
                                <input
                                    type="checkbox"
                                    checked={Boolean(form.popular)}
                                    onChange={(e) => updateField("popular", e.target.checked)}
                                    className="h-4 w-4 accent-[var(--wasla-accent)]"
                                />
                                <Star size={18} className="fill-[var(--wasla-accent)] text-[var(--wasla-accent)]" />
                                {text.popularLabel}
                            </label>

                            {/* Actions */}
                            <div className="flex flex-col-reverse gap-3 border-t border-[var(--wasla-border)] pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-5 py-3 font-bold text-[var(--wasla-text-secondary)] transition hover:bg-[var(--wasla-surface-alt)]"
                                >
                                    {text.cancel}
                                </button>

                                <button
                                    type="submit"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--wasla-accent)] px-6 py-3 font-bold text-white shadow-lg shadow-[var(--wasla-accent)]/20 transition hover:bg-[var(--wasla-accent-dark)]"
                                >
                                    <Save size={17} />
                                    {text.save}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}


