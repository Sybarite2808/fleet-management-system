import Vehicle from "../models/Vehicle.js";
import User from "../models/User.js";
import Trip from "../models/Trip.js";
import Booking from "../models/Booking.js";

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

  return {
    totalVehicles,
    totalDrivers,
    totalTrips,
    totalBookings,
    cancelledTrips,
    totalRevenue: revenueResult[0]?.totalRevenue || 0,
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
        "vehicle.ownerId": ownerId,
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

  return {
    totalRevenue: trips[0]?.totalRevenue || 0,
    totalTrips: trips[0]?.totalTrips || 0,
  };
};
