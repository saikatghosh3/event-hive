import { pool } from "../../config/db.js";

export type EventRow = {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
};

export type OrganizerRow = { id: number; name: string; email: string };
export type EventWithOrganizer = EventRow & { organizer: OrganizerRow };

export type CreateEventData = {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
};

export type EventUpdates = {
  [K in keyof CreateEventData]?: CreateEventData[K] | undefined;
};

const EVENT_COLUMNS =
  "id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at";

const ensureEventTables = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      date TIMESTAMPTZ NOT NULL,
      location TEXT NOT NULL,
      total_seats INTEGER NOT NULL CHECK (total_seats > 0),
      available_seats INTEGER NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats),
      price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
      organizer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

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

const createEvent = async (data: CreateEventData, organizerId: number) => {
  const result = await pool.query<EventRow>(
    `INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING ${EVENT_COLUMNS}`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      organizerId,
    ],
  );

  return result.rows[0] ?? null;
};

const getAllEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query<EventRow>(
      `SELECT ${EVENT_COLUMNS} FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }

  const result = await pool.query<EventRow>(
    `SELECT ${EVENT_COLUMNS} FROM events ORDER BY created_at DESC`,
  );
  return result.rows;
};

const findEventById = async (id: number) => {
  const result = await pool.query<EventRow>(
    `SELECT ${EVENT_COLUMNS} FROM events WHERE id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
};

const findOrganizerById = async (id: number) => {
  const result = await pool.query<OrganizerRow>(
    "SELECT id, name, email FROM users WHERE id = $1",
    [id],
  );
  return result.rows[0] ?? null;
};

const countSoldTickets = async (eventId: number) => {
  const result = await pool.query<{ sold: string }>(
    "SELECT COALESCE(SUM(tickets_booked), 0) AS sold FROM bookings WHERE event_id = $1 AND status = 'confirmed'",
    [eventId],
  );

  return Number(result.rows[0]?.sold ?? 0);
};

const updateEvent = async (
  id: number,
  updates: EventUpdates,
  availableSeats?: number,
) => {
  const fields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ] as const;

  const values: unknown[] = [];
  const setParts: string[] = [];

  for (const field of fields) {
    if (updates[field] !== undefined) {
      values.push(updates[field]);
      setParts.push(`${field} = $${values.length}`);
    }
  }

  if (availableSeats !== undefined) {
    values.push(availableSeats);
    setParts.push(`available_seats = $${values.length}`);
  }

  setParts.push("updated_at = NOW()");
  values.push(id);

  const result = await pool.query<EventRow>(
    `UPDATE events SET ${setParts.join(", ")} WHERE id = $${values.length} RETURNING ${EVENT_COLUMNS}`,
    values,
  );

  return result.rows[0] ?? null;
};

const hasConfirmedBookings = async (eventId: number) => {
  const result = await pool.query<{ has_confirmed: boolean }>(
    "SELECT EXISTS(SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed') AS has_confirmed",
    [eventId],
  );

  return result.rows[0]?.has_confirmed ?? false;
};

const deleteEvent = async (id: number) => {
  const result = await pool.query("DELETE FROM events WHERE id = $1", [id]);
  return result.rowCount === 1;
};

export const eventRepository = {
  ensureEventTables,
  createEvent,
  getAllEvents,
  findEventById,
  findOrganizerById,
  countSoldTickets,
  updateEvent,
  hasConfirmedBookings,
  deleteEvent,
};
