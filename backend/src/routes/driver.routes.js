import { Router } from "express";
import {
  registerDriver,
  assignVehicle,
  availableVehicles,
  myDriverProfile,
  listDrivers,
  getDriverAnalytics,
} from "../controllers/driver.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { cache } from "../middleware/cache.middleware.js";

const router = Router();

/** Driver */
router.post(
  "/register",
  authenticate,
  authorize("DRIVER"),
  registerDriver
);

router.get(
  "/vehicles",
  authenticate,
  authorize("DRIVER"),
  cache(() => "vehicles:available", 120),
  availableVehicles
);

router.get(
  "/me",
  authenticate,
  authorize("DRIVER"),
  myDriverProfile
);

router.get(
  "/analytics",
  authenticate,
  authorize("DRIVER"),
  getDriverAnalytics
);

/** Owner */
router.post(
  "/assign",
  authenticate,
  authorize("OWNER"),
  assignVehicle
);
router.get(
  "/",
  authenticate,
  authorize("OWNER"),
  listDrivers
);

export default router;
