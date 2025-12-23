import * as DriverService from "../services/driver.service.js";
import { getDriverEarnings } from "../services/analytics.service.js";

export const registerDriver = async (req, res, next) => {
  try {
    const driver = await DriverService.registerDriver(
      req.user.userId,
      req.body
    );
    res.status(201).json({ success: true, data: driver });
  } catch (err) {
    next(err);
  }
};

export const assignVehicle = async (req, res, next) => {
  try {
    const driver = await DriverService.assignVehicleToDriver(
      req.user.userId,
      req.body.driverId,
      req.body.vehicleId
    );
    res.status(200).json({ success: true, data: driver });
  } catch (err) {
    next(err);
  }
};

export const availableVehicles = async (req, res, next) => {
  try {
    const vehicles = await DriverService.getAvailableVehiclesForDriver();
    res.status(200).json({ success: true, data: vehicles });
  } catch (err) {
    next(err);
  }
};

export const myDriverProfile = async (req, res, next) => {
  try {
    const driver = await DriverService.getDriverProfile(req.user.userId);
    res.status(200).json({ success: true, data: driver });
  } catch (err) {
    next(err);
  }
};

export const listDrivers = async (req, res, next) => {
  try {
    const drivers = await DriverService.listDrivers();
    res.status(200).json({ success: true, data: drivers });
  } catch (err) {
    next(err);
  }
};

export const getDriverAnalytics = async (req, res, next) => {
  try {
    const analytics = await getDriverEarnings(req.user.userId);
    res.status(200).json({ success: true, data: analytics });
  } catch (err) {
    next(err);
  }
};
