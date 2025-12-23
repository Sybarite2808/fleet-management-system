import Vehicle from "../models/Vehicle.js";
import User from "../models/User.js";
import Trip from "../models/Trip.js";
import Booking from "../models/Booking.js";
import mongoose from "mongoose";

export const getAdminAnalytics = async () => {
  const [
    totalVehicles,
    totalDrivers,
    totalTrips,
    totalBookings,
    cancelledTrips,
    revenueResult,
  ] = await Promise.all([
    Vehicle.countDocuments({ isDeleted: false }),
    User.countDocuments({ role: "DRIVER", isDeleted: false }),
    Trip.countDocuments({ isDeleted: false }),
    Booking.countDocuments({ isDeleted: false }),
    Trip.countDocuments({ status: "CANCELLED", isDeleted: false }),
    Trip.aggregate([
      {
        $match: {
          isDeleted: false,
          status: "COMPLETED",
          totalFare: { $exists: true },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalFare" },
        },
      },
    ]),
  ]);

  const totalRevenue = revenueResult[0]?.totalRevenue || 0;
  const adminEarnings = totalRevenue * 0.20; // 20% for admin

  return {
    totalVehicles,
    totalDrivers,
    totalTrips,
    totalBookings,
    cancelledTrips,
    totalRevenue,
    adminEarnings,
  };
};

export const ownerTripInsights = async (ownerId) => {
  const trips = await Trip.aggregate([
    {
      $lookup: {
        from: "vehicles",
        localField: "vehicleId",
        foreignField: "_id",
        as: "vehicle",
      },
    },
    { $unwind: "$vehicle" },
    {
      $match: {
        "vehicle.ownerId": new mongoose.Types.ObjectId(ownerId),
        isDeleted: false,
        status: "COMPLETED",
      },
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: "$totalFare" },
        totalTrips: { $sum: 1 },
      },
    },
  ]);

  const totalRevenue = trips[0]?.totalRevenue || 0;
  const ownerEarnings = totalRevenue * 0.45; // 45% for owner

  return {
    totalRevenue,
    totalTrips: trips[0]?.totalTrips || 0,
    ownerEarnings,
  };
};

export const getDriverEarnings = async (driverId) => {
  const trips = await Trip.aggregate([
    {
      $match: {
        driverId: new mongoose.Types.ObjectId(driverId),
        isDeleted: false,
        status: "COMPLETED",
        totalFare: { $exists: true },
      },
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: "$totalFare" },
        totalTrips: { $sum: 1 },
      },
    },
  ]);

  const totalRevenue = trips[0]?.totalRevenue || 0;
  const driverEarnings = totalRevenue * 0.35; // 35% for driver

  return {
    totalRevenue,
    totalTrips: trips[0]?.totalTrips || 0,
    driverEarnings,
  };
};
