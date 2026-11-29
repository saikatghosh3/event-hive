import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middleware/error.middleware.js";
import { authService } from "./auth.service.js";
import { authValidation } from "./auth.validation.js";
import sendResponse from "../../utils/sendResponse.js";

const { signupSchema, loginSchema, fieldErrors } = authValidation;

const signupUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      next(new AppError(400, "Validation Error", fieldErrors(parsed.error)));
      return;
    }

    const data = await authService.signupUser(parsed.data);

    sendResponse(res, {
      statusCode: 201,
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

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = { signupUser, loginUser };
