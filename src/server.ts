import app from "./app.js";
import { pool } from "./config/db.js";
import { env } from "./config/env.js";
import { authRepository } from "./modules/auth/auth.repository.js";
import { eventRepository } from "./modules/event/event.repository.js";
import { bookingRepository } from "./modules/booking/booking.repository.js";

const checkDatabase = async () => {
  const client = await pool.connect();
  client.release();
};

const initialize = async () => {
  await checkDatabase();
  await authRepository.ensureUsersTable();
  await eventRepository.ensureEventTables();
  await bookingRepository.ensureBookingsTable();
};

await initialize();

if (!process.env.VERCEL) {
  app.listen(env.port, () => {
    console.log("Database connected successfully");
    console.log(`Server is running on port ${env.port}`);
  });
}

export default app;
