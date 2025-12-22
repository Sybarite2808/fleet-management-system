import { Router } from "express";
import {
  getAllUsers,
  getAllVehicles,
  getAllTrips,
  getAllBookings,
  getAdminAnalyticsController,
} from "../controllers/admin.controller.js";
import { adminOnly } from "../middleware/admin.middleware.js";

const router = Router();

router.use(adminOnly);

router.get("/users", getAllUsers);
router.get("/vehicles", getAllVehicles);
router.get("/trips", getAllTrips);
router.get("/bookings", getAllBookings);
router.get("/analytics", getAdminAnalyticsController);

export default router;
