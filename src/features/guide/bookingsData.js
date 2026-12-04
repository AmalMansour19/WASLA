// Mock data for the guide-side bookings pages (replace with API later).
// Put your own tour photos in public/images/bookings/ (or change the paths).

export const BOOKINGS = [
    { id: 'b1', tourEn: 'Pyramids of Giza Tour', tourAr: 'جولة أهرامات الجيزة', tourist: 'Sarah Ahmed', guests: 2, date: '2026-12-10', time: '09:00', price: 120, status: 'pending', image: '/images/bookings/pyramids.jpg' },
    { id: 'b2', tourEn: 'Cairo Islamic Tour', tourAr: 'جولة القاهرة الإسلامية', tourist: 'Mohamed Ali', guests: 1, date: '2026-12-12', time: '10:00', price: 100, status: 'confirmed', image: '/images/bookings/cairo.jpg' },
    { id: 'b3', tourEn: 'Nile Cruise Experience', tourAr: 'رحلة نيلية', tourist: 'Dina Mostafa', guests: 3, date: '2026-12-14', time: '19:00', price: 85, status: 'rejected', image: '/images/bookings/nile.jpg' },
    { id: 'b4', tourEn: 'Luxor Day Trip', tourAr: 'رحلة يوم في الأقصر', tourist: 'Omar Hassan', guests: 2, date: '2026-12-16', time: '08:00', price: 110, status: 'confirmed', image: '/images/bookings/luxor.jpg' },
    { id: 'b5', tourEn: 'Desert Safari Adventure', tourAr: 'مغامرة سفاري الصحراء', tourist: 'Nour Khaled', guests: 4, date: '2026-12-18', time: '16:00', price: 90, status: 'confirmed', image: '/images/bookings/safari.jpg' },
    { id: 'b6', tourEn: 'Pyramids of Giza Tour', tourAr: 'جولة أهرامات الجيزة', tourist: 'David Wilson', guests: 3, date: '2026-12-20', time: '09:00', price: 120, status: 'pending', image: '/images/bookings/pyramids.jpg' },
    { id: 'b7', tourEn: 'Nile Cruise Experience', tourAr: 'رحلة نيلية', tourist: 'Laila Samir', guests: 2, date: '2026-12-22', time: '19:00', price: 85, status: 'confirmed', image: '/images/bookings/nile.jpg' },
    { id: 'b8', tourEn: 'Luxor Day Trip', tourAr: 'رحلة يوم في الأقصر', tourist: 'John Smith', guests: 1, date: '2026-12-24', time: '08:00', price: 110, status: 'pending', image: '/images/bookings/luxor.jpg' },
    { id: 'b9', tourEn: 'Cairo Islamic Tour', tourAr: 'جولة القاهرة الإسلامية', tourist: 'Maria Lopez', guests: 2, date: '2026-12-26', time: '10:00', price: 100, status: 'confirmed', image: '/images/bookings/cairo.jpg' },
];

export const STATUS_STYLE = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    confirmed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    rejected: 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-300',
};

export const STATUS_COLOR = {
    confirmed: '#22a06b',
    pending: '#f5a524',
    rejected: '#e5484d',
};