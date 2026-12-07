const BOOKINGS_STORAGE_KEY = "wasla_bookings";

const CONFIRMATION_HOURS = 24;

function normalizeStatus(status) {
  return String(status || "")
    .trim()
    .toLowerCase();
}

export function getBookings() {
  try {
    const storedBookings = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    const bookings = storedBookings ? JSON.parse(storedBookings) : [];

    if (!Array.isArray(bookings)) {
      return [];
    }

    return updateExpiredBookings(bookings);
  } catch (error) {
    console.error("Failed to load bookings:", error);
    return [];
  }
}

export function updateExpiredBookings(bookings) {
  const now = new Date();

  let hasChanges = false;

  const updatedBookings = bookings.map((booking) => {
    const status = normalizeStatus(booking.status);

    if (status !== "pending" || !booking.bookingDate) {
      return booking;
    }

    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(booking.bookingDate);

    if (!dateMatch) {
      return booking;
    }

    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);

    const tripDate = new Date(year, month - 1, day);

    if (
      tripDate.getFullYear() !== year ||
      tripDate.getMonth() !== month - 1 ||
      tripDate.getDate() !== day
    ) {
      return booking;
    }

    const confirmationDeadline = new Date(
      tripDate.getTime() - CONFIRMATION_HOURS * 60 * 60 * 1000,
    );

    if (now >= confirmationDeadline) {
      hasChanges = true;

      return {
        ...booking,
        status: "Expired",
        expiredAt: now.toISOString(),
      };
    }

    return booking;
  });

  if (hasChanges) {
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(updatedBookings));
  }

  return updatedBookings;
}

export function getUserBookings(userId) {
  if (!userId) return [];

  return getBookings().filter(
    (booking) => String(booking.userId) === String(userId),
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

    status:
      normalizeStatus(bookingData.itemType) === "guide"
        ? "Pending"
        : "Confirmed",

    paymentMethod: bookingData.paymentMethod,
    paymentStatus: "demo_paid",
    paymentMode: "demo",

    createdAt: new Date().toISOString(),
  };

  const updatedBookings = [...bookings, newBooking];

  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(updatedBookings));

  return newBooking;
}

export function cancelBooking(bookingId, userId) {
  const bookings = getBookings();

  let cancelledBooking = null;

  const updatedBookings = bookings.map((booking) => {
    const isSameBooking = String(booking.id) === String(bookingId);

    const isSameUser = String(booking.userId) === String(userId);

    const status = normalizeStatus(booking.status);

    if (!isSameBooking || !isSameUser) {
      return booking;
    }

    if (status !== "pending" && status !== "confirmed") {
      return booking;
    }

    cancelledBooking = {
      ...booking,
      status: "Cancelled",
      cancelledAt: new Date().toISOString(),
    };

    return cancelledBooking;
  });

  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(updatedBookings));

  return cancelledBooking;
}
