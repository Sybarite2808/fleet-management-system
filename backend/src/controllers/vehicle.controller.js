import * as VehicleService from "../services/vehicle.service.js";
import redis from "../config/redis.js";
import { ownerTripInsights } from "../services/analytics.service.js";

export const createVehicle = async (req, res, next) => {
  try {
    const vehicle = await VehicleService.createVehicle(
      req.user.userId,
      req.body
    );
    // Invalidate owner vehicles cache
    await redis.del(`owner:vehicles:${req.user.userId}`);
    res.status(201).json({ success: true, data: vehicle });
  } catch (err) {
    next(err);
  }
};

export const myVehicles = async (req, res, next) => {
  try {
    const vehicles = await VehicleService.getOwnerVehicles(
      req.user.userId
    );
    res.status(200).json({ success: true, data: vehicles });
  } catch (err) {
    next(err);
  }
};

export const updateVehicle = async (req, res, next) => {
  try {
    const vehicle = await VehicleService.updateVehicle(
      req.params.id,
      req.user.userId,
      req.body
    );
    // Invalidate owner vehicles cache
    await redis.del(`owner:vehicles:${req.user.userId}`);
    res.status(200).json({ success: true, data: vehicle });
  } catch (err) {
    next(err);
  }
};

export const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await VehicleService.softDeleteVehicle(
      req.params.id,
      req.user.userId
    );
    // Invalidate owner vehicles cache
    await redis.del(`owner:vehicles:${req.user.userId}`);
    res.status(200).json({ success: true, data: vehicle });
  } catch (err) {
    next(err);
  }
};

export const browseVehicles = async (req, res, next) => {
  try {
    const vehicles = await VehicleService.browseVehicles(req.query);
    res.status(200).json({ success: true, data: vehicles });
  } catch (err) {
    next(err);
  }
};

export const getOwnerAnalytics = async (req, res, next) => {
  try {
    const analytics = await ownerTripInsights(req.user.userId);
    res.status(200).json({ success: true, data: analytics });
  } catch (err) {
    next(err);
  }
};
