import User from "../models/User.js";
import Vehicle from "../models/Vehicle.js";
import Trip from "../models/Trip.js";
import Booking from "../models/Booking.js";
import Driver from "../models/Driver.js";
import { getAdminAnalytics } from "../services/analytics.service.js";

export const getAllUsers = async (req, res) => {
  const users = await User.find({ isDeleted: false }).select("name email role isActive createdAt");
  res.json({ success: true, data: users });
};

export const getAllVehicles = async (req, res) => {
  const vehicles = await Vehicle.find().populate("ownerId", "email name");
  res.json({ success: true, data: vehicles });
};

export const getAllTrips = async (req, res) => {
  const trips = await Trip.find()
    .populate("vehicleId")
    .populate("driverId", "email name")
    .populate({
      path: "bookingId",
      populate: {
        path: "customerId",
        select: "email name"
      }
    });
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

export const updateVehicle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, pricePerKm } = req.body;

    const vehicle = await Vehicle.findByIdAndUpdate(
      id,
      { name, type, pricePerKm },
      { new: true, runValidators: true }
    );

    if (!vehicle) {
      return res.status(404).json({ success: false, message: "Vehicle not found" });
    }

    res.json({ success: true, data: vehicle });
  } catch (err) {
    next(err);
  }
};

export const deleteVehicle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vehicle = await Vehicle.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );

    if (!vehicle) {
      return res.status(404).json({ success: false, message: "Vehicle not found" });
    }

    res.json({ success: true, data: vehicle });
  } catch (err) {
    next(err);
  }
};

export const getAllDrivers = async (req, res, next) => {
  try {
    const drivers = await User.find({ role: 'DRIVER', isDeleted: false })
      .select("name email isActive createdAt");
    res.json({ success: true, data: drivers });
  } catch (err) {
    next(err);
  }
};

export const deleteDriver = async (req, res, next) => {
  try {
    const { id } = req.params;
    const driver = await Driver.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );

    if (!driver) {
      return res.status(404).json({ success: false, message: "Driver not found" });
    }

    res.json({ success: true, data: driver });
  } catch (err) {
    next(err);
  }
};

// Block/Unblock user
export const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// Delete user (soft delete)
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};
