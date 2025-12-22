
import express from "express";
import cors from "cors";
import morgan from "morgan";

import authRoutes from "./routes/auth.routes.js";
import vehicleRoutes from "./routes/vehicle.routes.js";
import driverRoutes from "./routes/driver.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import tripRoutes from "./routes/trip.routes.js";
import adminRoutes from "./routes/admin.routes.js";

import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

/* ---------- Core Middlewares ---------- */
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

/* ---------- Health Check ---------- */
app.get("/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is healthy" });
});

/* ---------- Routes ---------- */
app.use("/api/auth", authRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/drivers", driverRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/admin", adminRoutes);

/* ---------- Error Handler (ALWAYS LAST) ---------- */
app.use(errorHandler);

export default app;
