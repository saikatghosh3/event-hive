import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../../middleware/error.middleware.js";
import { authRepository, type PublicUser, type Role } from "./auth.repository.js";

const SALT_ROUNDS = 10;

type SignupPayload = { name: string; email: string; password: string; role: Role };
type LoginPayload = { email: string; password: string };

const signupUser = async (payload: SignupPayload): Promise<PublicUser> => {
  // email already registered check
  const existedUser = await authRepository.findUserByEmail(payload.email);
  if (existedUser) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

  return authRepository.createUser(
    payload.name,
    payload.email,
    hashedPassword,
    payload.role,
  );
};

const loginUser = async (payload: LoginPayload) => {
  const user = await authRepository.findUserByEmail(payload.email);

  // wrong email and wrong password -> same message
  if (!user || !(await bcrypt.compare(payload.password, user.password))) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = { id: user.id, role: user.role };
  const token = jwt.sign(jwtPayload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  } as SignOptions);

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
};

export const authService = { signupUser, loginUser };
