import app from "./app.js";
import { pool } from "./config/db.js";
import { env } from "./config/env.js";

const client = await pool.connect();
client.release();

app.listen(env.port, () => {
  console.log("Database connected successfully");
  console.log(`Server is running on port ${env.port}`);
});
