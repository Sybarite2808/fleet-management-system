import { Router } from "express";
import {
  createBooking,
  myBookings,
  cancelBooking,
  getOwnerPendingBookings,
  confirmBooking,
} from "../controllers/booking.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Customer routes
router.post("/", authenticate, authorize("CUSTOMER"), createBooking);
router.get("/me", authenticate, authorize("CUSTOMER"), myBookings);
router.patch("/:id/cancel", authenticate, authorize("CUSTOMER"), cancelBooking);

// Owner routes
router.get("/pending", authenticate, authorize("OWNER"), getOwnerPendingBookings);
router.patch("/:id/confirm", authenticate, authorize("OWNER"), confirmBooking);

export default router;
