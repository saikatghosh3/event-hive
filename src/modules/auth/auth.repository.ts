import { pool } from "../../config/db.js";

export type Role = "attendee" | "organizer";

export type UserRow = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
};

export type PublicUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
};

export const authRepository = {
  async ensureUsersTable() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee', 'organizer')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
  },

  async findUserByEmail(email: string) {
    const result = await pool.query<UserRow>(
      "SELECT id, name, email, password, role, created_at, updated_at FROM users WHERE email = $1",
      [email],
    );

    return result.rows[0] ?? null;
  },

  async createUser(name: string, email: string, password: string, role: Role) {
    const result = await pool.query<PublicUser>(
      "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at, updated_at",
      [name, email, password, role],
    );

    const user = result.rows[0];
    if (!user) {
      throw new Error("Failed to create user");
    }
    return user;
  },
};
