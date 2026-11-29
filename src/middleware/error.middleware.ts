import type { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/sendResponse.js";

type FieldError = { field: string; message: string };

class AppError extends Error {
  readonly statusCode: number;
  readonly errors: FieldError[] | undefined;

  constructor(statusCode: number, message: string, errors?: FieldError[]) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

const globalErrorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (error instanceof AppError) {
    if (error.errors) {
      sendResponse(res, {
        statusCode: error.statusCode,
        success: false,
        message: error.message,
        errors: error.errors,
      });
      return;
    }

    sendResponse(res, {
      statusCode: error.statusCode,
      success: false,
      message: error.message,
    });
    return;
  }

  console.error(error);
  sendResponse(res, {
    statusCode: 500,
    success: false,
    message: "Internal Server Error",
  });
};

export { AppError };
export const errorMiddleware = { globalErrorHandler };
