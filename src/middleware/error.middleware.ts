import type { NextFunction, Request, Response } from "express";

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
  // known error
  if (error instanceof AppError) {
    const body: { success: false; message: string; errors?: FieldError[] } = {
      success: false,
      message: error.message,
    };

    if (error.errors) {
      body.errors = error.errors;
    }

    res.status(error.statusCode).json(body);
    return;
  }

  console.error(error);
  res.status(500).json({ success: false, message: "Internal Server Error" });
};

export { AppError };
export const errorMiddleware = { globalErrorHandler };
