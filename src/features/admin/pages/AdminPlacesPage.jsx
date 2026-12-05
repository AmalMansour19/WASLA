
import { useEffect, useMemo, useState } from "react";
import {
    MapPin,
    Plus,
    Search,
    Filter,
    X,
    Map,
    CheckCircle2,
    Clock,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from "lucide-react";

import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";
import AdminPlaceCard from "../components/AdminPlaceCard.jsx";

import {
    getAdminPlaces,
    addAdminPlace,
    updateAdminPlace,
    deleteAdminPlace,
} from "../services/adminPlacesService.js";

const EMPTY_FORM = {
    nameAr: "",
    nameEn: "",
    descriptionAr: "",
    descriptionEn: "",
    category: "historical",
    governorate: "",
    city: "",
    district: "",
    imageUrl: "",
    mapUrl: "",
    website: "",
    latitude: "",
    longitude: "",
    entryFee: "",
    openingHours: "",
    reviewStatus: "needs-review",
};

function AdminPlacesPage() {
    const { language } = usePreferences();
    const isArabic = language === "ar";

    const [places, setPlaces] = useState(() => getAdminPlaces());

    // Search and filters
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [governorateFilter, setGovernorateFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(9);

    // Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPlace, setEditingPlace] = useState(null);
    const [formData, setFormData] = useState(EMPTY_FORM);

    useEffect(() => {
        setPlaces(getAdminPlaces());
    }, []);

    // Available filters
    const categories = useMemo(
        () =>
            [...new Set(places.map((place) => place.category).filter(Boolean))].sort(),
        [places]
    );

    const governorates = useMemo(
        () =>
            [...new Set(places.map((place) => place.governorate).filter(Boolean))].sort(),
        [places]
    );

    // Filter places
    const filteredPlaces = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return places.filter((place) => {
            const matchesSearch = [
                place.nameAr,
                place.nameEn,
                place.governorate,
                place.city,
                place.district,
            ].some((value) =>
                String(value || "").toLowerCase().includes(normalizedSearch)
            );

            const matchesCategory =
                categoryFilter === "all" || place.category === categoryFilter;

            const matchesGovernorate =
                governorateFilter === "all" ||
                place.governorate === governorateFilter;

            const matchesStatus =
                statusFilter === "all" ||
                (place.reviewStatus || "not-reviewed") === statusFilter;

            return (
                matchesSearch &&
                matchesCategory &&
                matchesGovernorate &&
                matchesStatus
            );
        });
    }, [places, search, categoryFilter, governorateFilter, statusFilter]);

    // Pagination calculations
    const totalPages = Math.ceil(filteredPlaces.length / itemsPerPage);

    const startIndex = (currentPage - 1) * itemsPerPage;

    const paginatedPlaces = filteredPlaces.slice(
        startIndex,
        startIndex + itemsPerPage
    );

    const startItem = filteredPlaces.length === 0 ? 0 : startIndex + 1;

    const endItem = Math.min(
        startIndex + itemsPerPage,
        filteredPlaces.length
    );

    // Reset to first page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [search, categoryFilter, governorateFilter, statusFilter, itemsPerPage]);

    // Keep current page valid after deletion
    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    // Statistics
    const stats = useMemo(
        () => [
            {
                label: isArabic ? "إجمالي الأماكن" : "Total Places",
                value: places.length,
                icon: MapPin,
                color: "text-[var(--wasla-primary)]",
            },
            {
                label: isArabic ? "تمت مراجعتها" : "Approved",
                value: places.filter(
                    (place) => place.reviewStatus === "approved"
                ).length,
                icon: CheckCircle2,
                color: "text-green-600",
            },
            {
                label: isArabic ? "تحتاج مراجعة" : "Needs Review",
                value: places.filter(
                    (place) => place.reviewStatus === "needs-review"
                ).length,
                icon: AlertCircle,
                color: "text-amber-600",
            },
            {
                label: isArabic ? "لم تتم مراجعتها" : "Not Reviewed",
                value: places.filter(
                    (place) =>
                        !place.reviewStatus ||
                        place.reviewStatus === "not-reviewed"
                ).length,
                icon: Clock,
                color: "text-gray-500",
            },
        ],
        [places, isArabic]
    );

    // Modal handlers
    function openAddModal() {
        setEditingPlace(null);
        setFormData({ ...EMPTY_FORM });
        setIsModalOpen(true);
    }

    function openEditModal(place) {
        setEditingPlace(place);

        setFormData({
            ...EMPTY_FORM,
            ...place,
            latitude: place.latitude ?? "",
            longitude: place.longitude ?? "",
            entryFee: place.entryFee ?? "",
            openingHours: place.openingHours ?? "",
        });

        setIsModalOpen(true);
    }

    function closeModal() {
        setIsModalOpen(false);
        setEditingPlace(null);
        setFormData({ ...EMPTY_FORM });
    }

    function handleInputChange(event) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    // Add / Update
    function handleSubmit(event) {
        event.preventDefault();

        if (!formData.nameEn.trim() && !formData.nameAr.trim()) {
            alert(
                isArabic
                    ? "أدخلي اسم المكان"
                    : "Please enter a place name"
            );
            return;
        }

        if (!formData.governorate.trim()) {
            alert(
                isArabic
                    ? "أدخلي المحافظة"
                    : "Please enter a governorate"
            );
            return;
        }

        const placeData = {
            ...formData,
            nameAr: formData.nameAr.trim(),
            nameEn: formData.nameEn.trim(),
            descriptionAr: formData.descriptionAr.trim(),
            descriptionEn: formData.descriptionEn.trim(),
            governorate: formData.governorate.trim(),
            city: formData.city.trim(),
            district: formData.district.trim(),
            latitude:
                formData.latitude === ""
                    ? null
                    : Number(formData.latitude),
            longitude:
                formData.longitude === ""
                    ? null
                    : Number(formData.longitude),
            entryFee: formData.entryFee.trim() || null,
            openingHours: formData.openingHours.trim() || null,
        };

        if (editingPlace) {
            const updatedPlace = updateAdminPlace(
                editingPlace.id,
                placeData
            );

            if (!updatedPlace) {
                alert(
                    isArabic
                        ? "تعذر حفظ التعديلات"
                        : "Failed to save changes"
                );
                return;
            }

            setPlaces((previous) =>
                previous.map((place) =>
                    place.id === editingPlace.id ? updatedPlace : place
                )
            );
        } else {
            const newPlace = addAdminPlace(placeData);

            if (!newPlace) {
                alert(
                    isArabic
                        ? "تعذر إضافة المكان"
                        : "Failed to add place"
                );
                return;
            }

            setPlaces((previous) => [newPlace, ...previous]);
            setCurrentPage(1);
        }

        closeModal();
    }

    // Delete
    function handleDelete(place) {
        const confirmed = window.confirm(
            isArabic
                ? `هل أنتِ متأكدة من حذف ${place.nameAr || place.nameEn}؟`
                : `Are you sure you want to delete ${place.nameEn || place.nameAr}?`
        );

        if (!confirmed) return;

        const deleted = deleteAdminPlace(place.id);

        if (!deleted) {
            alert(
                isArabic
                    ? "تعذر حذف المكان"
                    : "Failed to delete place"
            );
            return;
        }

        setPlaces((previous) =>
            previous.filter((item) => item.id !== place.id)
        );
    }

    // Update review status
    function handleStatusChange(id, reviewStatus) {
        const updatedPlace = updateAdminPlace(id, { reviewStatus });

        if (!updatedPlace) {
            alert(
                isArabic
                    ? "تعذر تحديث الحالة"
                    : "Failed to update status"
            );
            return;
        }

        setPlaces((previous) =>
            previous.map((place) =>
                place.id === id ? updatedPlace : place
            )
        );
    }

    function clearFilters() {
        setSearch("");
        setCategoryFilter("all");
        setGovernorateFilter("all");
        setStatusFilter("all");
        setCurrentPage(1);
    }

    // Pagination buttons
    function goToPage(page) {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    }

    function getVisiblePages() {
        const pages = [];
        const maxVisible = 5;

        let start = Math.max(1, currentPage - 2);
        let end = Math.min(totalPages, start + maxVisible - 1);

        if (end - start + 1 < maxVisible) {
            start = Math.max(1, end - maxVisible + 1);
        }

        for (let page = start; page <= end; page++) {
            pages.push(page);
        }

        return pages;
    }

    const inputClass =
        "w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-background)] px-4 py-3 text-sm text-[var(--wasla-text)] outline-none transition placeholder:text-[var(--wasla-muted)] focus:border-[var(--wasla-primary)]";

    const labelClass =
        "mb-2 block text-sm font-semibold text-[var(--wasla-text)]";

    return (
        <main
            dir={isArabic ? "rtl" : "ltr"}
            className="min-h-screen bg-[var(--wasla-background)] px-4 py-8 sm:px-6 lg:px-10"
        >
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-3 flex items-center gap-2 text-[var(--wasla-primary)]">
                            <Map size={22} />
                            <span className="text-sm font-semibold">
                                {isArabic
                                    ? "إدارة المنصة"
                                    : "Platform Management"}
                            </span>
                        </div>

                        <h1 className="text-3xl font-bold text-[var(--wasla-text)]">
                            {isArabic
                                ? "إدارة الأماكن السياحية"
                                : "Places Management"}
                        </h1>

                        <p className="mt-2 text-sm text-[var(--wasla-muted)]">
                            {isArabic
                                ? "إضافة وتعديل ومراجعة الأماكن السياحية في وصلة."
                                : "Add, edit, and review tourist destinations on WASLA."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openAddModal}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[var(--wasla-primary)] px-5 py-3 font-semibold text-white transition hover:opacity-90"
                    >
                        <Plus size={19} />
                        {isArabic
                            ? "إضافة مكان جديد"
                            : "Add New Place"}
                    </button>
                </div>

                {/* Statistics */}
                <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.label}
                                className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5"
                            >
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="text-sm text-[var(--wasla-muted)]">
                                        {stat.label}
                                    </span>
                                    <Icon size={22} className={stat.color} />
                                </div>

                                <p className="text-3xl font-bold text-[var(--wasla-text)]">
                                    {stat.value}
                                </p>
                            </div>
                        );
                    })}
                </section>

                {/* Search and Filters */}
                <section className="mb-8 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5">
                    <div className="mb-4 flex items-center gap-2 text-[var(--wasla-text)]">
                        <Filter size={19} />
                        <h2 className="font-bold">
                            {isArabic
                                ? "البحث والتصفية"
                                : "Search & Filters"}
                        </h2>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="relative">
                            <Search
                                size={18}
                                className={`absolute top-1/2 -translate-y-1/2 text-[var(--wasla-muted)] ${isArabic ? "right-3" : "left-3"
                                    }`}
                            />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder={
                                    isArabic
                                        ? "ابحث عن مكان..."
                                        : "Search places..."
                                }
                                className={`${inputClass} ${isArabic ? "pr-10" : "pl-10"
                                    }`}
                            />
                        </div>

                        <select
                            value={categoryFilter}
                            onChange={(event) =>
                                setCategoryFilter(event.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="all">
                                {isArabic
                                    ? "كل التصنيفات"
                                    : "All Categories"}
                            </option>

                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category.replace(/_/g, " ")}
                                </option>
                            ))}
                        </select>

                        <select
                            value={governorateFilter}
                            onChange={(event) =>
                                setGovernorateFilter(event.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="all">
                                {isArabic
                                    ? "كل المحافظات"
                                    : "All Governorates"}
                            </option>

                            {governorates.map((governorate) => (
                                <option
                                    key={governorate}
                                    value={governorate}
                                >
                                    {governorate}
                                </option>
                            ))}
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="all">
                                {isArabic
                                    ? "كل الحالات"
                                    : "All Statuses"}
                            </option>

                            <option value="approved">
                                {isArabic
                                    ? "تمت المراجعة"
                                    : "Approved"}
                            </option>

                            <option value="needs-review">
                                {isArabic
                                    ? "يحتاج مراجعة"
                                    : "Needs Review"}
                            </option>

                            <option value="not-reviewed">
                                {isArabic
                                    ? "لم تتم المراجعة"
                                    : "Not Reviewed"}
                            </option>
                        </select>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-[var(--wasla-muted)]">
                            {isArabic
                                ? `عرض ${filteredPlaces.length} من ${places.length} مكان`
                                : `Showing ${filteredPlaces.length} of ${places.length} places`}
                        </p>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="text-sm font-semibold text-[var(--wasla-primary)] hover:underline"
                        >
                            {isArabic ? "مسح الفلاتر" : "Clear Filters"}
                        </button>
                    </div>
                </section>

                {/* Places Grid */}
                {filteredPlaces.length > 0 ? (
                    <>
                        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {paginatedPlaces.map((place) => (
                                <AdminPlaceCard
                                    key={place.id}
                                    place={place}
                                    language={language}
                                    onEdit={openEditModal}
                                    onDelete={handleDelete}
                                    onStatusChange={handleStatusChange}
                                />
                            ))}
                        </section>

                        {/* Pagination */}
                        <section className="mt-8 flex flex-col gap-5 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">

                            {/* Results info */}
                            <div className="text-sm text-[var(--wasla-muted)]">
                                {isArabic
                                    ? `عرض ${startItem} إلى ${endItem} من ${filteredPlaces.length} مكان`
                                    : `Showing ${startItem} to ${endItem} of ${filteredPlaces.length} places`}
                            </div>

                            {/* Items per page */}
                            <div className="flex items-center gap-3">
                                <label
                                    htmlFor="itemsPerPage"
                                    className="whitespace-nowrap text-sm text-[var(--wasla-muted)]"
                                >
                                    {isArabic
                                        ? "عدد الكروت:"
                                        : "Cards per page:"}
                                </label>

                                <select
                                    id="itemsPerPage"
                                    value={itemsPerPage}
                                    onChange={(event) =>
                                        setItemsPerPage(Number(event.target.value))
                                    }
                                    className="rounded-lg border border-[var(--wasla-border)] bg-[var(--wasla-background)] px-3 py-2 text-sm text-[var(--wasla-text)] outline-none focus:border-[var(--wasla-primary)]"
                                >
                                    <option value={9}>9</option>
                                    <option value={12}>12</option>
                                    <option value={18}>18</option>
                                </select>
                            </div>

                            {/* Page navigation */}
                            <div className="flex flex-wrap items-center justify-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => goToPage(1)}
                                    disabled={currentPage === 1}
                                    aria-label="First page"
                                    className="rounded-lg border border-[var(--wasla-border)] p-2 text-[var(--wasla-text)] transition hover:bg-[var(--wasla-background)] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {isArabic ? (
                                        <ChevronsRight size={18} />
                                    ) : (
                                        <ChevronsLeft size={18} />
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => goToPage(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    aria-label="Previous page"
                                    className="rounded-lg border border-[var(--wasla-border)] p-2 text-[var(--wasla-text)] transition hover:bg-[var(--wasla-background)] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {isArabic ? (
                                        <ChevronRight size={18} />
                                    ) : (
                                        <ChevronLeft size={18} />
                                    )}
                                </button>

                                {getVisiblePages().map((page) => (
                                    <button
                                        key={page}
                                        type="button"
                                        onClick={() => goToPage(page)}
                                        className={`min-w-10 rounded-lg border px-3 py-2 text-sm font-semibold transition ${currentPage === page
                                                ? "border-[var(--wasla-primary)] bg-[var(--wasla-primary)] text-white"
                                                : "border-[var(--wasla-border)] text-[var(--wasla-text)] hover:bg-[var(--wasla-background)]"
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    onClick={() => goToPage(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    aria-label="Next page"
                                    className="rounded-lg border border-[var(--wasla-border)] p-2 text-[var(--wasla-text)] transition hover:bg-[var(--wasla-background)] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {isArabic ? (
                                        <ChevronLeft size={18} />
                                    ) : (
                                        <ChevronRight size={18} />
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => goToPage(totalPages)}
                                    disabled={currentPage === totalPages}
                                    aria-label="Last page"
                                    className="rounded-lg border border-[var(--wasla-border)] p-2 text-[var(--wasla-text)] transition hover:bg-[var(--wasla-background)] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {isArabic ? (
                                        <ChevronsLeft size={18} />
                                    ) : (
                                        <ChevronsRight size={18} />
                                    )}
                                </button>
                            </div>
                        </section>
                    </>
                ) : (
                    <div className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] px-5 py-16 text-center">
                        <MapPin
                            size={45}
                            className="mx-auto mb-4 text-[var(--wasla-muted)]"
                        />

                        <h3 className="text-lg font-bold text-[var(--wasla-text)]">
                            {isArabic
                                ? "لا توجد أماكن مطابقة"
                                : "No Places Found"}
                        </h3>

                        <p className="mt-2 text-sm text-[var(--wasla-muted)]">
                            {isArabic
                                ? "جربي تغيير كلمات البحث أو الفلاتر."
                                : "Try changing your search or filters."}
                        </p>
                    </div>
                )}
            </div>

            {/* Add / Edit Modal */}
            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="my-auto w-full max-w-3xl rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-surface)] shadow-2xl">

                        <div className="flex items-center justify-between border-b border-[var(--wasla-border)] p-5">
                            <div>
                                <h2 className="text-xl font-bold text-[var(--wasla-text)]">
                                    {editingPlace
                                        ? isArabic
                                            ? "تعديل المكان"
                                            : "Edit Place"
                                        : isArabic
                                            ? "إضافة مكان جديد"
                                            : "Add New Place"}
                                </h2>

                                <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                    {isArabic
                                        ? "أدخلي بيانات المكان السياحي."
                                        : "Enter the tourist place details."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-lg p-2 text-[var(--wasla-muted)] transition hover:bg-[var(--wasla-background)]"
                                aria-label="Close"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="max-h-[75vh] space-y-5 overflow-y-auto p-5"
                        >
                            <div className="grid gap-4 sm:grid-cols-2">

                                <div>
                                    <label className={labelClass}>
                                        اسم المكان بالعربي
                                    </label>
                                    <input
                                        name="nameAr"
                                        value={formData.nameAr}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                        placeholder="مثال: قلعة قايتباي"
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Place Name (English)
                                    </label>
                                    <input
                                        name="nameEn"
                                        value={formData.nameEn}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                        placeholder="Example: Qaitbay Citadel"
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        {isArabic ? "المحافظة" : "Governorate"} *
                                    </label>
                                    <input
                                        name="governorate"
                                        value={formData.governorate}
                                        onChange={handleInputChange}
                                        required
                                        className={inputClass}
                                        placeholder={
                                            isArabic ? "المحافظة" : "Governorate"
                                        }
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        {isArabic ? "المدينة" : "City"}
                                    </label>
                                    <input
                                        name="city"
                                        value={formData.city}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        {isArabic ? "المنطقة" : "District"}
                                    </label>
                                    <input
                                        name="district"
                                        value={formData.district}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        {isArabic ? "التصنيف" : "Category"}
                                    </label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                    >
                                        {categories.map((category) => (
                                            <option key={category} value={category}>
                                                {category.replace(/_/g, " ")}
                                            </option>
                                        ))}

                                        {!categories.includes("historical") && (
                                            <option value="historical">
                                                historical
                                            </option>
                                        )}
                                    </select>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>
                                        Image URL
                                    </label>
                                    <input
                                        name="imageUrl"
                                        type="url"
                                        value={formData.imageUrl}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                        placeholder="https://example.com/image.jpg"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>
                                        {isArabic
                                            ? "الوصف بالعربي"
                                            : "Arabic Description"}
                                    </label>
                                    <textarea
                                        name="descriptionAr"
                                        value={formData.descriptionAr}
                                        onChange={handleInputChange}
                                        rows={3}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>
                                        {isArabic
                                            ? "الوصف بالإنجليزي"
                                            : "English Description"}
                                    </label>
                                    <textarea
                                        name="descriptionEn"
                                        value={formData.descriptionEn}
                                        onChange={handleInputChange}
                                        rows={3}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Latitude
                                    </label>
                                    <input
                                        name="latitude"
                                        type="number"
                                        step="any"
                                        value={formData.latitude}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Longitude
                                    </label>
                                    <input
                                        name="longitude"
                                        type="number"
                                        step="any"
                                        value={formData.longitude}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Map URL
                                    </label>
                                    <input
                                        name="mapUrl"
                                        type="url"
                                        value={formData.mapUrl}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                        placeholder="https://maps.google.com/..."
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Website
                                    </label>
                                    <input
                                        name="website"
                                        type="url"
                                        value={formData.website}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                        placeholder="https://..."
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        {isArabic ? "سعر الدخول" : "Entry Fee"}
                                    </label>
                                    <input
                                        name="entryFee"
                                        value={formData.entryFee}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        {isArabic ? "مواعيد العمل" : "Opening Hours"}
                                    </label>
                                    <input
                                        name="openingHours"
                                        value={formData.openingHours}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>
                                        {isArabic
                                            ? "حالة المراجعة"
                                            : "Review Status"}
                                    </label>
                                    <select
                                        name="reviewStatus"
                                        value={formData.reviewStatus}
                                        onChange={handleInputChange}
                                        className={inputClass}
                                    >
                                        <option value="needs-review">
                                            {isArabic
                                                ? "يحتاج مراجعة"
                                                : "Needs Review"}
                                        </option>
                                        <option value="approved">
                                            {isArabic
                                                ? "تمت المراجعة"
                                                : "Approved"}
                                        </option>
                                        <option value="not-reviewed">
                                            {isArabic
                                                ? "لم تتم المراجعة"
                                                : "Not Reviewed"}
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-[var(--wasla-border)] pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-[var(--wasla-border)] px-6 py-3 text-sm font-semibold text-[var(--wasla-text)] transition hover:bg-[var(--wasla-background)]"
                                >
                                    {isArabic ? "إلغاء" : "Cancel"}
                                </button>

                                <button
                                    type="submit"
                                    className="rounded-xl bg-[var(--wasla-primary)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                                >
                                    {editingPlace
                                        ? isArabic
                                            ? "حفظ التعديلات"
                                            : "Save Changes"
                                        : isArabic
                                            ? "إضافة المكان"
                                            : "Add Place"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}

export default AdminPlacesPage;
