import "dotenv/config";

const dbUrl = process.env.DATABASE_URL ?? process.env["connection string"];
const secret = process.env.JWT_SECRET;

if (!dbUrl) {
  throw new Error("DATABASE_URL is missing");
}

if (!secret) {
  throw new Error("JWT_SECRET is missing");
}

export const env = {
  port: Number(process.env.PORT ?? 3000),
  connectionString: dbUrl,
  jwtSecret: secret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
};
