import User from "../models/User.js";
import Vehicle from "../models/Vehicle.js";
import Trip from "../models/Trip.js";
import Booking from "../models/Booking.js";
import { getAdminAnalytics } from "../services/analytics.service.js";

export const getAllUsers = async (req, res) => {
  const users = await User.find().select("email role createdAt");
  res.json({ success: true, data: users });
};

export const getAllVehicles = async (req, res) => {
  const vehicles = await Vehicle.find().populate("ownerId", "email");
  res.json({ success: true, data: vehicles });
};

export const getAllTrips = async (req, res) => {
  const trips = await Trip.find()
    .populate("vehicleId")
    .populate("driverId", "email");
  res.json({ success: true, data: trips });
};

export const getAllBookings = async (req, res) => {
  const bookings = await Booking.find()
    .populate("vehicleId")
    .populate("customerId", "email");
  res.json({ success: true, data: bookings });
};

export const getAdminAnalyticsController = async (req, res, next) => {
  try {
    const data = await getAdminAnalytics();
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};
