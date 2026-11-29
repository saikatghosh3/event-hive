import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middleware/error.middleware.js";
import { bookingService } from "./booking.service.js";
import { bookingValidation } from "./booking.validation.js";
import sendResponse from "../../utils/sendResponse.js";

const { bookEventSchema, idParamSchema, fieldErrors } = bookingValidation;

const bookTickets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = bookEventSchema.safeParse(req.body);
    if (!parsed.success) {
      next(new AppError(400, "Validation Error", fieldErrors(parsed.error)));
      return;
    }

    const data = await bookingService.bookTickets(parsed.data, req.user!.id);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await bookingService.getBookings(req.user!.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = idParamSchema.safeParse(req.params);
    if (!parsed.success) {
      next(new AppError(400, "Validation Error", fieldErrors(parsed.error)));
      return;
    }

    const data = await bookingService.cancelBooking(parsed.data.id, req.user!.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = { bookTickets, getBookings, cancelBooking };
