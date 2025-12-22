import { Router } from "express";
import {
  assignTrip,
  startTrip,
  completeTrip,
  myTrips,
  assignTripForOwner,
  getOwnerTrips,
} from "../controllers/trip.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Owner endpoints
router.post("/", authenticate, authorize("OWNER"), assignTripForOwner);
router.get("/owner", authenticate, authorize("OWNER"), getOwnerTrips);

// Existing booking-based assignment (admin/owner)
router.post(
  "/assign",
  authenticate,
  authorize("ADMIN", "OWNER"),
  assignTrip
);

// Driver endpoints
router.get("/driver", authenticate, authorize("DRIVER"), myTrips);
router.patch("/:id/start", authenticate, authorize("DRIVER"), startTrip);
router.patch("/:id/complete", authenticate, authorize("DRIVER"), completeTrip);

export default router;
