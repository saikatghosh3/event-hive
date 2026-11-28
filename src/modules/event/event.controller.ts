import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middleware/error.middleware.js";
import { eventService } from "./event.service.js";
import { eventValidation } from "./event.validation.js";

const { createEventSchema, updateEventSchema, idParamSchema, listQuerySchema, fieldErrors } =
  eventValidation;

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
      next(new AppError(400, "Validation Error", fieldErrors(parsed.error)));
      return;
    }

    const data = await eventService.createEvent(parsed.data, req.user!.id);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getAllEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = listQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      next(new AppError(400, "Validation Error", fieldErrors(parsed.error)));
      return;
    }

    const data = await eventService.getEvents(parsed.data.search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getEventById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = idParamSchema.safeParse(req.params);
    if (!parsed.success) {
      next(new AppError(400, "Validation Error", fieldErrors(parsed.error)));
      return;
    }

    const data = await eventService.getEventById(parsed.data.id);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const idParsed = idParamSchema.safeParse(req.params);
    if (!idParsed.success) {
      next(new AppError(400, "Validation Error", fieldErrors(idParsed.error)));
      return;
    }

    const bodyParsed = updateEventSchema.safeParse(req.body);
    if (!bodyParsed.success) {
      next(new AppError(400, "Validation Error", fieldErrors(bodyParsed.error)));
      return;
    }

    const data = await eventService.updateEvent(
      idParsed.data.id,
      bodyParsed.data,
      req.user!.id,
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = idParamSchema.safeParse(req.params);
    if (!parsed.success) {
      next(new AppError(400, "Validation Error", fieldErrors(parsed.error)));
      return;
    }

    await eventService.deleteEvent(parsed.data.id, req.user!.id);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
