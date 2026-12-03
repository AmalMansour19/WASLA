
import { useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";

import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    Check,
    CheckCircle2,
    CreditCard,
    ShieldCheck,
    Wallet,
    Users,
    MapPin,
    LockKeyhole,
    X,
    LoaderCircle,
    Ticket,
    Sparkles,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import { usePreferences } from "../../../app/contexts/PreferencesContext.jsx";
import { useAuth } from "../../../app/contexts/AuthContext.jsx";

import { createBooking } from "../services/bookingService.js";

import placesData from "../../../data/places-with-images.json";

function BookingPage() {
    const [searchParams] = useSearchParams();

    const { language } = usePreferences();
    const { user } = useAuth();

    const isArabic = language === "ar";

    const type = searchParams.get("type");
    const itemId = searchParams.get("itemId");

    const [currentStep, setCurrentStep] = useState(1);

    const [guests, setGuests] = useState(1);
    const [bookingDate, setBookingDate] = useState("");

    const [paymentMethod, setPaymentMethod] = useState("visa");

    const [cardName, setCardName] = useState("");
    const [cardNumber, setCardNumber] = useState("");
    const [expiryDate, setExpiryDate] = useState("");
    const [cvv, setCvv] = useState("");

    const [walletPhone, setWalletPhone] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [notification, setNotification] = useState(null);
    const [confirmedBooking, setConfirmedBooking] = useState(null);

    const submissionLock = useRef(false);

    const selectedPlace =
        type === "place"
            ? placesData.find(
                (place) => String(place.id) === String(itemId)
            )
            : null;

    const placeIndex = placesData.findIndex(
        (place) => String(place.id) === String(itemId)
    );

    // Demo pricing
    const bookingPrice = 100 + (placeIndex % 9) * 50;
    const totalPrice = bookingPrice * (Number(guests) || 1);

    const today = new Date();

    const formatLocalDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const minDate = formatLocalDate(today);

    const maxDate = formatLocalDate(
        new Date(
            today.getFullYear() + 5,
            today.getMonth(),
            today.getDate()
        )
    );

    const showNotification = (type, message) => {
        setNotification({ type, message });
    };

    const placeName = selectedPlace
        ? isArabic
            ? selectedPlace.nameAr
            : selectedPlace.nameEn
        : "";

    const formattedCardNumber = cardNumber.replace(
        /(\d{4})(?=\d)/g,
        "$1 "
    );

    const formatExpiryDate = (value) => {
        const digits = value.replace(/\D/g, "").slice(0, 6);

        if (digits.length <= 2) return digits;

        return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    };

    const validateExpiryDate = (value) => {
        const match = value.match(
            /^(0[1-9]|1[0-2])\/(\d{2}|\d{4})$/
        );

        if (!match) return false;

        const month = Number(match[1]);
        let year = Number(match[2]);

        if (match[2].length === 2) {
            year += 2000;
        }

        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth() + 1;

        return (
            year > currentYear ||
            (year === currentYear && month >= currentMonth)
        );
    };

    // Step 1: Validate booking details
    const handleContinueToPayment = (e) => {
        e.preventDefault();

        setNotification(null);

        if (!user?.id) {
            showNotification(
                "error",
                isArabic
                    ? "يجب تسجيل الدخول أولاً."
                    : "Please log in before booking."
            );
            return;
        }

        if (!selectedPlace) {
            showNotification(
                "error",
                isArabic
                    ? "المكان غير موجود."
                    : "The selected destination was not found."
            );
            return;
        }

        const selectedDate = new Date(`${bookingDate}T00:00:00`);
        const minAllowedDate = new Date(`${minDate}T00:00:00`);
        const maxAllowedDate = new Date(`${maxDate}T00:00:00`);

        const isValidDate =
            bookingDate &&
            !Number.isNaN(selectedDate.getTime()) &&
            selectedDate >= minAllowedDate &&
            selectedDate <= maxAllowedDate;

        if (!isValidDate) {
            showNotification(
                "error",
                isArabic
                    ? "اختاري تاريخ رحلة صحيحًا."
                    : "Please select a valid trip date."
            );
            return;
        }

        if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
            showNotification(
                "error",
                isArabic
                    ? "عدد الأفراد يجب أن يكون بين 1 و20."
                    : "Guests must be between 1 and 20."
            );
            return;
        }

        setCurrentStep(2);
        setNotification(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Step 2: Validate payment details
    const validatePayment = () => {
        if (paymentMethod === "visa") {
            const cleanCardNumber = cardNumber.replace(/\D/g, "");
            const cleanCardName = cardName.trim().replace(/\s+/g, " ");

            if (!cleanCardName) {
                showNotification(
                    "error",
                    isArabic
                        ? "اكتبي اسم حامل البطاقة."
                        : "Please enter the cardholder name."
                );
                return false;
            }

            if (!/^\d{16}$/.test(cleanCardNumber)) {
                showNotification(
                    "error",
                    isArabic
                        ? "رقم البطاقة يجب أن يتكون من 16 رقمًا."
                        : "Card number must contain 16 digits."
                );
                return false;
            }

            if (!validateExpiryDate(expiryDate)) {
                showNotification(
                    "error",
                    isArabic
                        ? "تاريخ انتهاء البطاقة غير صحيح أو منتهي."
                        : "Card expiry date is invalid or expired."
                );
                return false;
            }

            if (!/^\d{3,4}$/.test(cvv)) {
                showNotification(
                    "error",
                    isArabic
                        ? "رمز CVV يجب أن يتكون من 3 أو 4 أرقام."
                        : "CVV must contain 3 or 4 digits."
                );
                return false;
            }
        }

        if (paymentMethod === "vodafone") {
            if (!/^01[0125]\d{8}$/.test(walletPhone)) {
                showNotification(
                    "error",
                    isArabic
                        ? "أدخلي رقم فودافون كاش تجريبي صحيح."
                        : "Please enter a valid demo Vodafone Cash number."
                );
                return false;
            }
        }

        return true;
    };

    // Step 2: Confirm demo payment and save booking
    const handleConfirmBooking = (e) => {
        e.preventDefault();

        if (submissionLock.current || confirmedBooking) return;

        setNotification(null);

        if (!validatePayment()) return;

        submissionLock.current = true;
        setIsSubmitting(true);

        try {
            const newBooking = createBooking({
                userId: user.id,

                itemType: "place",
                itemId: selectedPlace.id,
                itemName: placeName,
                itemImage: selectedPlace.imageUrl,

                bookingDate,
                guests,

                pricePerPerson: bookingPrice,
                totalPrice,

                paymentMethod,
            });

            if (!newBooking) {
                throw new Error("BOOKING_CREATION_FAILED");
            }

            setConfirmedBooking(newBooking);
            setCurrentStep(3);
            setNotification(null);

            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (error) {
            console.error("Booking error:", error);

            showNotification(
                "error",
                isArabic
                    ? "حدث خطأ أثناء الحجز. حاولي مرة أخرى."
                    : "Something went wrong. Please try again."
            );
        } finally {
            submissionLock.current = false;
            setIsSubmitting(false);
        }
    };

    const handleBack = () => {
        if (currentStep > 1 && currentStep < 3) {
            setCurrentStep(currentStep - 1);
            setNotification(null);
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    if (!selectedPlace) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[var(--wasla-background)] p-6">
                <div className="text-center">
                    <MapPin
                        size={48}
                        className="mx-auto mb-4 text-[var(--wasla-primary)]"
                    />

                    <h1 className="text-2xl font-bold text-[var(--wasla-text)]">
                        {isArabic ? "المكان غير موجود" : "Place not found"}
                    </h1>

                    <Link
                        to="/places"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--wasla-primary)] px-6 py-3 font-bold text-white"
                    >
                        {isArabic ? "استكشاف الأماكن" : "Explore Places"}
                    </Link>
                </div>
            </main>
        );
    }

    const inputClass =
        "w-full rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-background)] px-4 py-3.5 text-[var(--wasla-text)] outline-none transition placeholder:text-[var(--wasla-text)] placeholder:opacity-40 focus:border-[var(--wasla-primary)] focus:ring-2 focus:ring-[var(--wasla-primary)]/10 disabled:opacity-60";

    const labelClass =
        "mb-2 block text-sm font-semibold text-[var(--wasla-text)]";

    const steps = [
        {
            number: 1,
            title: isArabic ? "تفاصيل الحجز" : "Booking",
        },
        {
            number: 2,
            title: isArabic ? "الدفع" : "Payment",
        },
        {
            number: 3,
            title: isArabic ? "التأكيد" : "Confirmation",
        },
    ];

    return (
        <main
            dir={isArabic ? "rtl" : "ltr"}
            className="min-h-screen bg-[var(--wasla-background)] pb-16"
        >
            {/* Hero */}
            <section className="relative overflow-hidden bg-[#102B43] px-4 py-10 text-white sm:py-14">
                <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#FF8A32]/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 left-10 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

                <div className="relative mx-auto max-w-6xl">
                    <Link
                        to="/places"
                        className="mb-8 inline-flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
                    >
                        {isArabic ? (
                            <ArrowRight size={17} />
                        ) : (
                            <ArrowLeft size={17} />
                        )}

                        {isArabic ? "العودة للأماكن" : "Back to destinations"}
                    </Link>

                    <div className="max-w-2xl">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-[#FFB477]">
                            <Sparkles size={15} />
                            {isArabic
                                ? "رحلتك تبدأ من هنا"
                                : "Your journey starts here"}
                        </div>

                        <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                            {currentStep === 1
                                ? isArabic
                                    ? "احجزي رحلتك القادمة"
                                    : "Book Your Next Adventure"
                                : currentStep === 2
                                    ? isArabic
                                        ? "اختاري طريقة الدفع"
                                        : "Complete Your Payment"
                                    : isArabic
                                        ? "رحلتك أصبحت مؤكدة!"
                                        : "Your Trip Is Confirmed!"}
                        </h1>

                        <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
                            {currentStep === 1
                                ? isArabic
                                    ? "حددي تفاصيل رحلتك للانتقال إلى الخطوة التالية."
                                    : "Choose your trip details to continue to the next step."
                                : currentStep === 2
                                    ? isArabic
                                        ? "راجعي الإجمالي واختاري وسيلة الدفع التجريبية."
                                        : "Review your total and choose a demo payment method."
                                    : isArabic
                                        ? "تم حفظ حجزك التجريبي بنجاح. نتمنى لك رحلة ممتعة."
                                        : "Your demo booking has been saved successfully. Enjoy your trip!"}
                        </p>
                    </div>

                    {/* Interactive Progress */}
                    <div className="mt-9 flex max-w-2xl items-center gap-2 sm:gap-4">
                        {steps.map((step, index) => {
                            const isCompleted = currentStep > step.number;
                            const isActive = currentStep === step.number;

                            return (
                                <div
                                    key={step.number}
                                    className="flex flex-1 items-center gap-2 sm:gap-4"
                                >
                                    <div className="flex shrink-0 flex-col items-center gap-2">
                                        <div
                                            className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold transition sm:h-11 sm:w-11 ${isCompleted
                                                    ? "border-[#FF8A32] bg-[#FF8A32] text-white"
                                                    : isActive
                                                        ? "border-[#FF8A32] bg-[#FF8A32] text-white"
                                                        : "border-white/30 bg-white/10 text-white/60"
                                                }`}
                                        >
                                            {isCompleted ? (
                                                <Check size={20} />
                                            ) : (
                                                step.number
                                            )}
                                        </div>

                                        <span
                                            className={`whitespace-nowrap text-[10px] font-semibold sm:text-sm ${isActive || isCompleted
                                                    ? "text-white"
                                                    : "text-white/50"
                                                }`}
                                        >
                                            {step.title}
                                        </span>
                                    </div>

                                    {index < steps.length - 1 && (
                                        <div
                                            className={`mb-6 h-0.5 flex-1 rounded-full ${currentStep > step.number
                                                    ? "bg-[#FF8A32]"
                                                    : "bg-white/20"
                                                }`}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            <div className="mx-auto grid max-w-6xl gap-7 px-4 py-8 lg:grid-cols-[1fr_360px] lg:items-start">
                {/* Main Content */}
                <div className="min-w-0 space-y-6">
                    {/* Notification */}
                    {notification && (
                        <div
                            role="alert"
                            className={`flex items-start gap-3 rounded-2xl border p-4 ${notification.type === "success"
                                    ? "border-green-200 bg-green-50 text-green-800"
                                    : "border-red-200 bg-red-50 text-red-700"
                                }`}
                        >
                            {notification.type === "success" ? (
                                <CheckCircle2 className="mt-0.5 shrink-0" size={22} />
                            ) : (
                                <X className="mt-0.5 shrink-0" size={22} />
                            )}

                            <p className="flex-1 text-sm font-semibold leading-6">
                                {notification.message}
                            </p>

                            <button
                                type="button"
                                onClick={() => setNotification(null)}
                                aria-label="Close notification"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {/* STEP 1: BOOKING */}
                    {currentStep === 1 && (
                        <form
                            onSubmit={handleContinueToPayment}
                            className="space-y-6"
                        >
                            <section className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-card)] p-5 shadow-sm sm:p-7">
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF8A32]/10 text-[#FF8A32]">
                                        <CalendarDays size={23} />
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-bold text-[var(--wasla-text)]">
                                            {isArabic ? "تفاصيل الرحلة" : "Trip Details"}
                                        </h2>

                                        <p className="mt-1 text-xs text-[var(--wasla-text)] opacity-55">
                                            {isArabic
                                                ? "حددي موعد رحلتك وعدد المشاركين"
                                                : "Choose your date and number of guests"}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="bookingDate" className={labelClass}>
                                            {isArabic ? "تاريخ الرحلة" : "Trip Date"}
                                        </label>

                                        <div className="relative">
                                            <CalendarDays
                                                size={19}
                                                className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[var(--wasla-primary)] ${isArabic ? "right-4" : "left-4"
                                                    }`}
                                            />

                                            <input
                                                id="bookingDate"
                                                type="date"
                                                min={minDate}
                                                max={maxDate}
                                                value={bookingDate}
                                                onChange={(e) => setBookingDate(e.target.value)}
                                                required
                                                className={`${inputClass} ${isArabic ? "pr-12" : "pl-12"
                                                    }`}
                                            />
                                        </div>

                                        <p className="mt-2 text-xs text-[var(--wasla-text)] opacity-50">
                                            {isArabic
                                                ? "اختاري تاريخًا خلال الخمس سنوات القادمة"
                                                : "Choose a date within the next five years"}
                                        </p>
                                    </div>

                                    <div>
                                        <label htmlFor="guests" className={labelClass}>
                                            {isArabic ? "عدد الأفراد" : "Number of Guests"}
                                        </label>

                                        <div className="relative">
                                            <Users
                                                size={19}
                                                className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[var(--wasla-primary)] ${isArabic ? "right-4" : "left-4"
                                                    }`}
                                            />

                                            <input
                                                id="guests"
                                                type="number"
                                                min="1"
                                                max="20"
                                                value={guests}
                                                onChange={(e) => {
                                                    const value = e.target.value;

                                                    if (value === "") {
                                                        setGuests("");
                                                        return;
                                                    }

                                                    const number = Number(value);

                                                    if (
                                                        Number.isInteger(number) &&
                                                        number >= 1 &&
                                                        number <= 20
                                                    ) {
                                                        setGuests(number);
                                                    }
                                                }}
                                                onBlur={() => {
                                                    if (!guests || guests < 1) {
                                                        setGuests(1);
                                                    }
                                                }}
                                                required
                                                className={`${inputClass} ${isArabic ? "pr-12" : "pl-12"
                                                    }`}
                                            />
                                        </div>

                                        <p className="mt-2 text-xs text-[var(--wasla-text)] opacity-50">
                                            {isArabic
                                                ? "يمكن حجز من 1 إلى 20 فردًا"
                                                : "From 1 to 20 guests"}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <button
                                type="submit"
                                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#FF8A32] px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-[#FF8A32]/20 transition hover:-translate-y-0.5 hover:bg-[#f4771d]"
                            >
                                {isArabic ? "الانتقال إلى الدفع" : "Continue to Payment"}
                                {isArabic ? (
                                    <ChevronLeft size={21} />
                                ) : (
                                    <ChevronRight size={21} />
                                )}
                            </button>
                        </form>
                    )}

                    {/* STEP 2: PAYMENT */}
                    {currentStep === 2 && (
                        <form
                            onSubmit={handleConfirmBooking}
                            className="space-y-6"
                        >
                            <section className="rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-card)] p-5 shadow-sm sm:p-7">
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF8A32]/10 text-[#FF8A32]">
                                        <CreditCard size={23} />
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-bold text-[var(--wasla-text)]">
                                            {isArabic ? "طريقة الدفع" : "Payment Method"}
                                        </h2>

                                        <p className="mt-1 text-xs text-[var(--wasla-text)] opacity-55">
                                            {isArabic
                                                ? "اختاري وسيلة الدفع التجريبية المناسبة"
                                                : "Select your preferred demo payment method"}
                                        </p>
                                    </div>
                                </div>

                                {/* Payment Choices */}
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <button
                                        type="button"
                                        disabled={isSubmitting}
                                        onClick={() => {
                                            setPaymentMethod("visa");
                                            setNotification(null);
                                        }}
                                        className={`flex items-center gap-3 rounded-xl border-2 p-4 text-start transition ${paymentMethod === "visa"
                                                ? "border-[#FF8A32] bg-[#FF8A32]/5"
                                                : "border-[var(--wasla-border)] hover:border-[#FF8A32]/50"
                                            }`}
                                    >
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102B43]/10 text-[#102B43]">
                                            <CreditCard size={23} />
                                        </div>

                                        <div className="flex-1">
                                            <p className="font-bold text-[var(--wasla-text)]">
                                                Visa / Mastercard
                                            </p>
                                            <p className="mt-1 text-xs text-[var(--wasla-text)] opacity-50">
                                                {isArabic ? "بطاقة تجريبية" : "Demo card"}
                                            </p>
                                        </div>

                                        {paymentMethod === "visa" && (
                                            <CheckCircle2 size={20} className="text-[#FF8A32]" />
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        disabled={isSubmitting}
                                        onClick={() => {
                                            setPaymentMethod("vodafone");
                                            setNotification(null);
                                        }}
                                        className={`flex items-center gap-3 rounded-xl border-2 p-4 text-start transition ${paymentMethod === "vodafone"
                                                ? "border-[#FF8A32] bg-[#FF8A32]/5"
                                                : "border-[var(--wasla-border)] hover:border-[#FF8A32]/50"
                                            }`}
                                    >
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                            <Wallet size={23} />
                                        </div>

                                        <div className="flex-1">
                                            <p className="font-bold text-[var(--wasla-text)]">
                                                Vodafone Cash
                                            </p>
                                            <p className="mt-1 text-xs text-[var(--wasla-text)] opacity-50">
                                                {isArabic ? "محفظة تجريبية" : "Demo wallet"}
                                            </p>
                                        </div>

                                        {paymentMethod === "vodafone" && (
                                            <CheckCircle2 size={20} className="text-[#FF8A32]" />
                                        )}
                                    </button>
                                </div>

                                {/* Visa Form */}
                                {paymentMethod === "visa" && (
                                    <div className="mt-6 space-y-5 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-background)] p-4 sm:p-5">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <h3 className="font-bold text-[var(--wasla-text)]">
                                                {isArabic
                                                    ? "بيانات البطاقة التجريبية"
                                                    : "Demo Card Details"}
                                            </h3>

                                            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--wasla-text)] opacity-50">
                                                <LockKeyhole size={14} />
                                                Secure Demo Form
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="cardName" className={labelClass}>
                                                {isArabic
                                                    ? "اسم حامل البطاقة"
                                                    : "Cardholder Name"}
                                            </label>

                                            <input
                                                id="cardName"
                                                type="text"
                                                autoComplete="off"
                                                value={cardName}
                                                onChange={(e) => setCardName(e.target.value)}
                                                placeholder={
                                                    isArabic ? "الاسم التجريبي" : "Demo User"
                                                }
                                                required
                                                disabled={isSubmitting}
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="cardNumber" className={labelClass}>
                                                {isArabic ? "رقم البطاقة" : "Card Number"}
                                            </label>

                                            <input
                                                id="cardNumber"
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete="off"
                                                maxLength={19}
                                                value={formattedCardNumber}
                                                onChange={(e) => {
                                                    setCardNumber(
                                                        e.target.value
                                                            .replace(/\D/g, "")
                                                            .slice(0, 16)
                                                    );
                                                }}
                                                placeholder="4242 4242 4242 4242"
                                                required
                                                disabled={isSubmitting}
                                                className={`${inputClass} font-mono tracking-wider`}
                                            />

                                            <p className="mt-2 text-xs text-[var(--wasla-text)] opacity-50">
                                                {isArabic
                                                    ? "أدخلي 16 رقمًا تجريبيًا"
                                                    : "Enter 16 demo digits"}
                                            </p>
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label htmlFor="expiryDate" className={labelClass}>
                                                    {isArabic ? "تاريخ الانتهاء" : "Expiry Date"}
                                                </label>

                                                <input
                                                    id="expiryDate"
                                                    type="text"
                                                    inputMode="numeric"
                                                    autoComplete="off"
                                                    maxLength={7}
                                                    value={expiryDate}
                                                    onChange={(e) =>
                                                        setExpiryDate(
                                                            formatExpiryDate(e.target.value)
                                                        )
                                                    }
                                                    placeholder="MM/YY"
                                                    required
                                                    disabled={isSubmitting}
                                                    className={`${inputClass} font-mono`}
                                                />

                                                <p className="mt-2 text-xs text-[var(--wasla-text)] opacity-50">
                                                    MM/YY or MM/YYYY
                                                </p>
                                            </div>

                                            <div>
                                                <label htmlFor="cvv" className={labelClass}>
                                                    CVV
                                                </label>

                                                <input
                                                    id="cvv"
                                                    type="password"
                                                    inputMode="numeric"
                                                    autoComplete="off"
                                                    maxLength={4}
                                                    value={cvv}
                                                    onChange={(e) =>
                                                        setCvv(
                                                            e.target.value
                                                                .replace(/\D/g, "")
                                                                .slice(0, 4)
                                                        )
                                                    }
                                                    placeholder="123"
                                                    required
                                                    disabled={isSubmitting}
                                                    className={`${inputClass} font-mono`}
                                                />
                                            </div>
                                        </div>

                                        <div className="rounded-xl border border-[#FF8A32]/20 bg-[#FF8A32]/5 p-3">
                                            <p className="text-xs leading-6 text-[var(--wasla-text)]">
                                                {isArabic
                                                    ? "للتجربة فقط: استخدمي 4242 4242 4242 4242، وتاريخ انتهاء مستقبلي مثل 12/28، ورمز 123."
                                                    : "For testing only: use 4242 4242 4242 4242, a future expiry such as 12/28, and CVV 123."}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Vodafone Form */}
                                {paymentMethod === "vodafone" && (
                                    <div className="mt-6 space-y-4 rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-background)] p-4 sm:p-5">
                                        <h3 className="font-bold text-[var(--wasla-text)]">
                                            {isArabic
                                                ? "بيانات فودافون كاش التجريبية"
                                                : "Demo Vodafone Cash Details"}
                                        </h3>

                                        <div>
                                            <label htmlFor="walletPhone" className={labelClass}>
                                                {isArabic ? "رقم المحفظة" : "Wallet Number"}
                                            </label>

                                            <input
                                                id="walletPhone"
                                                type="tel"
                                                inputMode="numeric"
                                                autoComplete="off"
                                                maxLength={11}
                                                value={walletPhone}
                                                onChange={(e) =>
                                                    setWalletPhone(
                                                        e.target.value
                                                            .replace(/\D/g, "")
                                                            .slice(0, 11)
                                                    )
                                                }
                                                placeholder="01012345678"
                                                required
                                                disabled={isSubmitting}
                                                className={`${inputClass} font-mono`}
                                            />

                                            <p className="mt-2 text-xs text-[var(--wasla-text)] opacity-50">
                                                {isArabic
                                                    ? "استخدمي رقمًا تجريبيًا يبدأ بـ 010 أو 011 أو 012 أو 015"
                                                    : "Use an 11-digit demo number starting with 010, 011, 012, or 015"}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </section>

                            {/* Demo Notice */}
                            <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-blue-900">
                                <ShieldCheck size={24} className="mt-0.5 shrink-0" />

                                <div>
                                    <p className="font-bold">
                                        {isArabic ? "دفع تجريبي فقط" : "Demo Payment Only"}
                                    </p>

                                    <p className="mt-1 text-sm leading-6 text-blue-800">
                                        {isArabic
                                            ? "لن يتم خصم أي أموال. لا تدخلي بيانات بطاقتك أو محفظتك الحقيقية. هذه محاكاة لعملية الدفع لأغراض المشروع فقط."
                                            : "No money will be charged. Never enter real card or wallet details. This is a simulated payment for project demonstration only."}
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    disabled={isSubmitting}
                                    className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--wasla-border)] px-6 py-4 font-bold text-[var(--wasla-text)] transition hover:bg-[var(--wasla-card)] disabled:opacity-50"
                                >
                                    {isArabic ? (
                                        <ChevronRight size={20} />
                                    ) : (
                                        <ChevronLeft size={20} />
                                    )}
                                    {isArabic ? "رجوع للحجز" : "Back to Booking"}
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex items-center justify-center gap-3 rounded-2xl bg-[#FF8A32] px-6 py-4 font-extrabold text-white shadow-lg shadow-[#FF8A32]/20 transition hover:-translate-y-0.5 hover:bg-[#f4771d] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <LoaderCircle size={21} className="animate-spin" />
                                            {isArabic ? "جاري التأكيد..." : "Confirming..."}
                                        </>
                                    ) : (
                                        <>
                                            <LockKeyhole size={19} />
                                            {isArabic
                                                ? "تأكيد الدفع التجريبي"
                                                : "Confirm Demo Payment"}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* STEP 3: CONFIRMATION */}
                    {currentStep === 3 && confirmedBooking && (
                        <section className="overflow-hidden rounded-2xl border border-green-200 bg-[var(--wasla-card)] shadow-sm">
                            <div className="bg-green-50 px-6 py-10 text-center">
                                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-700">
                                    <CheckCircle2 size={44} />
                                </div>

                                <h2 className="mt-5 text-2xl font-extrabold text-green-900">
                                    {isArabic
                                        ? "تم تأكيد حجزك بنجاح!"
                                        : "Booking Confirmed!"}
                                </h2>

                                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-green-800">
                                    {isArabic
                                        ? "تم حفظ حجزك التجريبي بنجاح. يمكنك مراجعة تفاصيله من لوحة تحكم السائح."
                                        : "Your demo booking has been saved successfully. You can review its details from your tourist dashboard."}
                                </p>
                            </div>

                            <div className="space-y-5 p-5 sm:p-7">
                                <div className="rounded-xl border border-[var(--wasla-border)] p-4">
                                    <p className="text-xs text-[var(--wasla-text)] opacity-55">
                                        {isArabic ? "رقم الحجز" : "Booking ID"}
                                    </p>

                                    <p className="mt-2 break-all font-mono text-sm font-bold text-[var(--wasla-text)]">
                                        {confirmedBooking.id}
                                    </p>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="rounded-xl bg-[var(--wasla-background)] p-4">
                                        <div className="flex items-center gap-2 text-sm text-[var(--wasla-text)] opacity-60">
                                            <MapPin size={17} />
                                            {isArabic ? "الوجهة" : "Destination"}
                                        </div>

                                        <p className="mt-2 font-bold text-[var(--wasla-text)]">
                                            {placeName}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-[var(--wasla-background)] p-4">
                                        <div className="flex items-center gap-2 text-sm text-[var(--wasla-text)] opacity-60">
                                            <CalendarDays size={17} />
                                            {isArabic ? "تاريخ الرحلة" : "Trip Date"}
                                        </div>

                                        <p className="mt-2 font-bold text-[var(--wasla-text)]">
                                            {confirmedBooking.bookingDate}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-[var(--wasla-background)] p-4">
                                        <div className="flex items-center gap-2 text-sm text-[var(--wasla-text)] opacity-60">
                                            <Users size={17} />
                                            {isArabic ? "عدد الأفراد" : "Guests"}
                                        </div>

                                        <p className="mt-2 font-bold text-[var(--wasla-text)]">
                                            {confirmedBooking.guests}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-[var(--wasla-background)] p-4">
                                        <div className="flex items-center gap-2 text-sm text-[var(--wasla-text)] opacity-60">
                                            <CreditCard size={17} />
                                            {isArabic ? "طريقة الدفع" : "Payment Method"}
                                        </div>

                                        <p className="mt-2 font-bold text-[var(--wasla-text)]">
                                            {confirmedBooking.paymentMethod === "visa"
                                                ? "Visa / Mastercard"
                                                : "Vodafone Cash"}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between rounded-xl bg-[#102B43] p-5 text-white">
                                    <div>
                                        <p className="text-sm text-white/70">
                                            {isArabic ? "إجمالي الحجز" : "Total Amount"}
                                        </p>
                                        <p className="mt-1 text-xs text-white/50">
                                            {isArabic ? "دفع تجريبي" : "Demo payment"}
                                        </p>
                                    </div>

                                    <p className="text-2xl font-extrabold text-[#FF8A32]">
                                        {confirmedBooking.totalPrice} EGP
                                    </p>
                                </div>

                                <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-900">
                                    <ShieldCheck size={22} className="mt-0.5 shrink-0" />

                                    <p className="text-sm leading-6 text-blue-800">
                                        {isArabic
                                            ? "هذه عملية حجز ودفع تجريبية لأغراض المشروع. لم يتم خصم أي أموال."
                                            : "This is a simulated booking and payment for the project. No money has been charged."}
                                    </p>
                                </div>

                                <Link
                                    to="/dashboard/tourist"
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF8A32] px-6 py-4 font-extrabold text-white transition hover:bg-[#f4771d]"
                                >
                                    {isArabic
                                        ? "العودة إلى لوحة تحكم السائح"
                                        : "Go to Tourist Dashboard"}
                                    {isArabic ? (
                                        <ArrowLeft size={19} />
                                    ) : (
                                        <ArrowRight size={19} />
                                    )}
                                </Link>

                                <Link
                                    to="/places"
                                    className="block text-center text-sm font-semibold text-[var(--wasla-primary)] transition hover:underline"
                                >
                                    {isArabic ? "استكشاف أماكن أخرى" : "Explore More Places"}
                                </Link>
                            </div>
                        </section>
                    )}
                </div>

                {/* Booking Summary */}
                <aside className="lg:sticky lg:top-6">
                    <div className="overflow-hidden rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-card)] shadow-sm">
                        <div className="border-b border-[var(--wasla-border)] p-5 sm:p-6">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-lg font-extrabold text-[var(--wasla-text)]">
                                    {isArabic ? "ملخص الحجز" : "Booking Summary"}
                                </h2>

                                <span className="rounded-full bg-[#FF8A32]/10 px-3 py-1 text-xs font-bold text-[#FF8A32]">
                                    WASLA
                                </span>
                            </div>

                            <p className="mt-1 text-xs text-[var(--wasla-text)] opacity-50">
                                {isArabic
                                    ? "راجعي تفاصيل رحلتك قبل التأكيد"
                                    : "Review your trip before confirming"}
                            </p>
                        </div>

                        <div className="p-5 sm:p-6">
                            <div className="relative overflow-hidden rounded-xl">
                                <img
                                    src={selectedPlace.imageUrl}
                                    alt={placeName}
                                    className="h-48 w-full object-cover"
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                                <div className="absolute bottom-4 right-4 left-4">
                                    <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#FF8A32] px-3 py-1 text-xs font-bold text-white">
                                        <Ticket size={13} />
                                        {isArabic ? "وجهتك القادمة" : "Your Destination"}
                                    </span>

                                    <h3 className="text-xl font-extrabold text-white">
                                        {placeName}
                                    </h3>

                                    <p className="mt-1 flex items-center gap-1 text-xs text-white/80">
                                        <MapPin size={14} />
                                        {selectedPlace.governorate} - {selectedPlace.city}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 space-y-4">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 text-sm text-[var(--wasla-text)] opacity-65">
                                        <CalendarDays size={17} />
                                        {isArabic ? "تاريخ الرحلة" : "Trip Date"}
                                    </div>

                                    <span className="text-sm font-bold text-[var(--wasla-text)]">
                                        {bookingDate || (isArabic ? "لم يحدد بعد" : "Not selected")}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 text-sm text-[var(--wasla-text)] opacity-65">
                                        <Users size={17} />
                                        {isArabic ? "عدد الأفراد" : "Guests"}
                                    </div>

                                    <span className="text-sm font-bold text-[var(--wasla-text)]">
                                        {guests || 1}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 text-sm text-[var(--wasla-text)] opacity-65">
                                        <CreditCard size={17} />
                                        {isArabic ? "سعر الفرد" : "Price per person"}
                                    </div>

                                    <span className="text-sm font-bold text-[var(--wasla-text)]">
                                        {bookingPrice} EGP
                                    </span>
                                </div>
                            </div>

                            <div className="my-6 border-t border-dashed border-[var(--wasla-border)]" />

                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-bold text-[var(--wasla-text)]">
                                        {isArabic ? "الإجمالي" : "Total Amount"}
                                    </p>

                                    <p className="mt-1 text-xs text-[var(--wasla-text)] opacity-50">
                                        {isArabic
                                            ? "شامل جميع الأفراد"
                                            : "Including all guests"}
                                    </p>
                                </div>

                                <p className="text-2xl font-extrabold text-[#FF8A32]">
                                    {confirmedBooking
                                        ? confirmedBooking.totalPrice
                                        : totalPrice}
                                    <span className="ms-1 text-xs">EGP</span>
                                </p>
                            </div>

                            <div className="mt-5 rounded-xl bg-[var(--wasla-background)] p-4">
                                <div className="flex items-start gap-2">
                                    <ShieldCheck
                                        size={19}
                                        className="mt-0.5 shrink-0 text-[#FF8A32]"
                                    />

                                    <p className="text-xs leading-6 text-[var(--wasla-text)] opacity-70">
                                        {isArabic
                                            ? "يمكنك مراجعة تفاصيل حجزك في لوحة تحكم السائح بعد إتمام العملية."
                                            : "You can review your booking details in your tourist dashboard after completing the process."}
                                    </p>
                                </div>
                            </div>

                            {confirmedBooking && (
                                <div className="mt-5 flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm font-bold text-green-700">
                                    <CheckCircle2 size={19} />
                                    {isArabic
                                        ? "الحجز محفوظ بنجاح"
                                        : "Booking saved successfully"}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[var(--wasla-text)] opacity-50">
                        <LockKeyhole size={14} />
                        {isArabic
                            ? "بيانات الدفع التجريبية لا يتم حفظها"
                            : "Demo payment details are not stored"}
                    </div>
                </aside>
            </div>
        </main>
    );
}

export default BookingPage;
