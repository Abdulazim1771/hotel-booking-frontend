/**
 * Booking window used for date-picker limits. The backend's configured
 * BookingWindowDays is the real rule and answers with a 400 field error;
 * this value only keeps the pickers sensible. Guess: 180 days, as in the prototype.
 */
export const BOOKING_WINDOW_DAYS = 180
export const MAX_GUESTS = 4
