import { pool } from "../../config/db.js";

export type BookingStatus = "confirmed" | "cancelled";

export type BookingRow = {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
};

export type EventForBooking = {
  id: number;
  organizer_id: number;
  date: Date;
  price: string;
  available_seats: number;
};

export type EventBrief = { id: number; title: string; date: Date; location: string };

export type UserBookingRow = {
  id: number;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
};

const BOOKING_COLUMNS =
  "id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at";

const ensureBookingsTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      attendee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
      total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
      status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
};

const findEventForBooking = async (eventId: number) => {
  const result = await pool.query<EventForBooking>(
    "SELECT id, organizer_id, date, price, available_seats FROM events WHERE id = $1",
    [eventId],
  );

  return result.rows[0] ?? null;
};

const findEventBriefById = async (eventId: number) => {
  const result = await pool.query<EventBrief>(
    "SELECT id, title, date, location FROM events WHERE id = $1",
    [eventId],
  );

  return result.rows[0] ?? null;
};

const findBookingById = async (id: number) => {
  const result = await pool.query<BookingRow>(
    `SELECT ${BOOKING_COLUMNS} FROM bookings WHERE id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
};

const createBooking = async (
  eventId: number,
  attendeeId: number,
  tickets: number,
) => {
  const client = await pool.connect();
  let committed = false;

  try {
    await client.query("BEGIN");

    const updated = await client.query<{ price: string }>(
      "UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2 AND available_seats >= $1 RETURNING price",
      [tickets, eventId],
    );

    if (!updated.rows[0]) {
      await client.query("ROLLBACK");
      return null;
    }

    const totalPrice = (Number(updated.rows[0].price) * tickets).toFixed(2);

    const result = await client.query<BookingRow>(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING ${BOOKING_COLUMNS}`,
      [eventId, attendeeId, tickets, totalPrice],
    );

    await client.query("COMMIT");
    committed = true;

    return result.rows[0] ?? null;
  } catch (error) {
    if (!committed) {
      await client.query("ROLLBACK").catch(() => undefined);
    }
    throw error;
  } finally {
    client.release();
  }
};

const getUserBookings = async (attendeeId: number) => {
  const result = await pool.query<UserBookingRow>(
    `SELECT b.id, e.id AS event_id, e.title AS event_title, e.date AS event_date,
            e.location AS event_location, b.tickets_booked, b.total_price, b.status, b.created_at
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId],
  );

  return result.rows;
};

const cancelBooking = async (
  id: number,
  eventId: number,
  tickets: number,
) => {
  const client = await pool.connect();
  let committed = false;

  try {
    await client.query("BEGIN");

    const result = await client.query<BookingRow>(
      `UPDATE bookings SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 AND status = 'confirmed'
       RETURNING ${BOOKING_COLUMNS}`,
      [id],
    );

    if (!result.rows[0]) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query(
      "UPDATE events SET available_seats = LEAST(available_seats + $1, total_seats), updated_at = NOW() WHERE id = $2",
      [tickets, eventId],
    );

    await client.query("COMMIT");
    committed = true;

    return result.rows[0];
  } catch (error) {
    if (!committed) {
      await client.query("ROLLBACK").catch(() => undefined);
    }
    throw error;
  } finally {
    client.release();
  }
};

export const bookingRepository = {
  ensureBookingsTable,
  findEventForBooking,
  findEventBriefById,
  findBookingById,
  createBooking,
  getUserBookings,
  cancelBooking,
};
