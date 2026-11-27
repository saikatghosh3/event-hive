import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "./error.middleware.js";

type Role = "attendee" | "organizer";

const extractToken = (header: string | undefined) => {
  if (!header) {
    return undefined;
  }

  // bearer token support
  if (header.startsWith("Bearer ")) {
    return header.slice(7).trim() || undefined;
  }

  return header.trim() || undefined;
};

const authenticate = (req: Request, _res: Response, next: NextFunction) => {
  try {
    const token = extractToken(req.headers.authorization);
    if (!token) {
      throw new AppError(401, "Unauthorized");
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    if (
      typeof decoded !== "object" ||
      decoded === null ||
      typeof decoded.id !== "number" ||
      (decoded.role !== "attendee" && decoded.role !== "organizer")
    ) {
      throw new AppError(401, "Unauthorized");
    }

    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    next(new AppError(401, "Unauthorized"));
  }
};

const authorizeRoles = (...roles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError(401, "Unauthorized"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError(403, "Forbidden"));
      return;
    }

    next();
  };
};

export const authMiddleware = { authenticate, authorizeRoles };
