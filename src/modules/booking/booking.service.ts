import { AppError } from "../../middleware/error.middleware.js";
import {
  bookingRepository,
  type BookingRow,
  type BookingStatus,
  type UserBookingRow,
} from "./booking.repository.js";

type BookTicketsPayload = { event_id: number; tickets_booked: number };

const bookTickets = async (payload: BookTicketsPayload, userId: number) => {
  const event = await bookingRepository.findEventForBooking(payload.event_id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id === userId) {
    throw new AppError(403, "Forbidden");
  }

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(400, "Event has already passed");
  }

  if (event.available_seats < payload.tickets_booked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const booking = await bookingRepository.createBooking(
    payload.event_id,
    userId,
    payload.tickets_booked,
  );

  if (!booking) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  return {
    id: booking.id,
    event_id: booking.event_id,
    attendee_id: booking.attendee_id,
    tickets_booked: booking.tickets_booked,
    total_price: booking.total_price,
    status: booking.status,
    created_at: booking.created_at,
    updated_at: booking.updated_at,
  };
};

const getBookings = async (userId: number) => {
  const rows = await bookingRepository.getUserBookings(userId);

  return rows.map((row: UserBookingRow) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBooking = async (id: number, userId: number) => {
  const booking = await bookingRepository.findBookingById(id);
  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  if (booking.attendee_id !== userId) {
    throw new AppError(403, "Forbidden");
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking already cancelled");
  }

  const event = await bookingRepository.findEventBriefById(booking.event_id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(400, "Event has already passed");
  }

  const updated = await bookingRepository.cancelBooking(
    id,
    booking.event_id,
    booking.tickets_booked,
  );

  if (!updated) {
    throw new AppError(409, "Booking already cancelled");
  }

  const result: BookingRow = updated;
  const status: BookingStatus = result.status;

  return {
    id: result.id,
    event_id: result.event_id,
    attendee_id: result.attendee_id,
    tickets_booked: result.tickets_booked,
    total_price: result.total_price,
    status,
    created_at: result.created_at,
    updated_at: result.updated_at,
  };
};

export const bookingService = { bookTickets, getBookings, cancelBooking };
