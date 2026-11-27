import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middleware/error.middleware.js";
import { authService } from "./auth.service.js";
import { authValidation } from "./auth.validation.js";

const { signupSchema, loginSchema, fieldErrors } = authValidation;

const signupUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // validation first
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      next(new AppError(400, "Validation Error", fieldErrors(parsed.error)));
      return;
    }

    const data = await authService.signupUser(parsed.data);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      next(new AppError(400, "Validation Error", fieldErrors(parsed.error)));
      return;
    }

    const data = await authService.loginUser(parsed.data);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = { signupUser, loginUser };
