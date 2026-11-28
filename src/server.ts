import app from "./app.js";
import { pool } from "./config/db.js";
import { env } from "./config/env.js";
import { authRepository } from "./modules/auth/auth.repository.js";
import { eventRepository } from "./modules/event/event.repository.js";

const checkDatabase = async () => {
  const client = await pool.connect();
  client.release();
};

const startServer = async () => {
  // db check before listen
  await checkDatabase();
  await authRepository.ensureUsersTable();
  await eventRepository.ensureEventTables();

  app.listen(env.port, () => {
    console.log("Database connected successfully");
    console.log(`Server is running on port ${env.port}`);
  });
};

await startServer();
