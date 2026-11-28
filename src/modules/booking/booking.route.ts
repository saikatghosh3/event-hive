import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { bookingController } from "./booking.controller.js";

const router = Router();

router.post("/", authMiddleware.authenticate, bookingController.bookTickets);
router.get("/", authMiddleware.authenticate, bookingController.getBookings);
router.patch("/:id/cancel", authMiddleware.authenticate, bookingController.cancelBooking);

export const bookingRoute = router;
