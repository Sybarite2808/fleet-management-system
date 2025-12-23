import { Router } from "express";
import {
  createVehicle,
  myVehicles,
  updateVehicle,
  deleteVehicle,
  browseVehicles,
  getOwnerAnalytics,
} from "../controllers/vehicle.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { cache } from "../middleware/cache.middleware.js";

const router = Router();

/** Owner */
router.post("/", authenticate, authorize("OWNER"), createVehicle);
router.get(
  "/me",
  authenticate,
  authorize("OWNER"),
  cache((req) => `owner:vehicles:${req.user.userId}`, 120),
  myVehicles
);
router.get("/analytics", authenticate, authorize("OWNER"), getOwnerAnalytics);
router.patch("/:id", authenticate, authorize("OWNER"), updateVehicle);
router.delete("/:id", authenticate, authorize("OWNER"), deleteVehicle);

/** Customer (browse) */
router.get("/", browseVehicles);

export default router;
