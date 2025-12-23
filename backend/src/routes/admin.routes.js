import { Router } from "express";
import {
  getAllUsers,
  getAllVehicles,
  getAllTrips,
  getAllBookings,
  getAdminAnalyticsController,
  updateVehicle,
  deleteVehicle,
  getAllDrivers,
  deleteDriver,
  toggleUserStatus,
  deleteUser,
} from "../controllers/admin.controller.js";
import { adminOnly } from "../middleware/admin.middleware.js";

const router = Router();

router.use(adminOnly);

// Users
router.get("/users", getAllUsers);
router.patch("/users/:id/toggle-status", toggleUserStatus);
router.delete("/users/:id", deleteUser);

// Vehicles
router.get("/vehicles", getAllVehicles);
router.patch("/vehicles/:id", updateVehicle);
router.delete("/vehicles/:id", deleteVehicle);

// Drivers
router.get("/drivers", getAllDrivers);
router.delete("/drivers/:id", deleteDriver);

// Trips & Bookings
router.get("/trips", getAllTrips);
router.get("/bookings", getAllBookings);

// Analytics
router.get("/analytics", getAdminAnalyticsController);

export default router;
