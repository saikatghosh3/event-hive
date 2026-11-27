import "dotenv/config";

const connectionString = process.env.DATABASE_URL ?? process.env["connection string"];

if (!connectionString) {
  throw new Error("DATABASE_URL is missing");
}

export const env = {
  port: Number(process.env.PORT ?? 3000),
  connectionString,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
};
