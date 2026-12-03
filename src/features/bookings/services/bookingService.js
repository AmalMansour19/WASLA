
const BOOKINGS_STORAGE_KEY = "wasla_bookings";

export function getBookings() {
    try {
        const bookings = localStorage.getItem(BOOKINGS_STORAGE_KEY);
        return bookings ? JSON.parse(bookings) : [];
    } catch (error) {
        console.error("Failed to load bookings:", error);
        return [];
    }
}

export function getUserBookings(userId) {
    if (!userId) return [];

    return getBookings().filter(
        (booking) => String(booking.userId) === String(userId)
    );
}

export function createBooking(bookingData) {
    const bookings = getBookings();

    const newBooking = {
        id: crypto.randomUUID(),
        userId: bookingData.userId,

        itemType: bookingData.itemType,
        itemId: bookingData.itemId,
        itemName: bookingData.itemName,
        itemImage: bookingData.itemImage,

        bookingDate: bookingData.bookingDate,
        guests: bookingData.guests,

        pricePerPerson: bookingData.pricePerPerson,
        totalPrice: bookingData.totalPrice,

        status: "Confirmed",
        paymentMethod: bookingData.paymentMethod,
        paymentStatus: "demo_paid",
        paymentMode: "demo",

        createdAt: new Date().toISOString(),
    };

    const updatedBookings = [...bookings, newBooking];

    localStorage.setItem(
        BOOKINGS_STORAGE_KEY,
        JSON.stringify(updatedBookings)
    );

    return newBooking;
}

export function cancelBooking(bookingId, userId) {
    const bookings = getBookings();

    const updatedBookings = bookings.map((booking) => {
        if (
            booking.id === bookingId &&
            String(booking.userId) === String(userId)
        ) {
            return {
                ...booking,
                status: "Cancelled",
            };
        }

        return booking;
    });

    localStorage.setItem(
        BOOKINGS_STORAGE_KEY,
        JSON.stringify(updatedBookings)
    );

    return updatedBookings.find(
        (booking) => booking.id === bookingId
    );
}
