import express from "express";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { loggerMiddleware } from "./middleware/logger.middleware.js";
import { authRoute } from "./modules/auth/auth.route.js";
import { eventRoute } from "./modules/event/event.route.js";
import { bookingRoute } from "./modules/booking/booking.route.js";
import sendResponse from "./utils/sendResponse.js";

const app = express();

app.set("json spaces", 2);

app.use(loggerMiddleware.requestLogger);
app.use(express.json());

app.get("/", (_req, res) => {
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Hello World",
    data: { service: "EventHive API" },
  });
});

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);
app.use(errorMiddleware.globalErrorHandler);

export default app;
