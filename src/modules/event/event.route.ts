import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { eventController } from "./event.controller.js";

const router = Router();

// /api/v1/events
router.post(
  "/",
  authMiddleware.authenticate,
  authMiddleware.authorizeRoles("organizer"),
  eventController.createEvent,
);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);
router.patch(
  "/:id",
  authMiddleware.authenticate,
  authMiddleware.authorizeRoles("organizer"),
  eventController.updateEvent,
);
router.delete(
  "/:id",
  authMiddleware.authenticate,
  authMiddleware.authorizeRoles("organizer"),
  eventController.deleteEvent,
);

export const eventRoute = router;
