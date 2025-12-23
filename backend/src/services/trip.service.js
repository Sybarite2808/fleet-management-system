import Trip from "../models/Trip.js";
import Booking from "../models/Booking.js";
import Vehicle from "../models/Vehicle.js";
import User from "../models/User.js";
import { sendTripCompletedEmail, sendTripCancelledEmail } from "./email.service.js";

export const assignTripForOwner = async ({ vehicleId, driverId, ownerId }) => {
  const vehicle = await Vehicle.findOne({ _id: vehicleId, ownerId, isDeleted: false });
  if (!vehicle) throw new Error("Vehicle not found or not owned by you");

  const driver = await User.findById(driverId);
  if (!driver || driver.role !== "DRIVER") throw new Error("Invalid driver");

  const activeTrip = await Trip.findOne({ driverId, status: { $in: ["ASSIGNED", "ONGOING"] } });
  if (activeTrip) throw new Error("Driver already has an active trip");

  if (vehicle.isAvailable === false) throw new Error("Vehicle not available");

  return Trip.create({ vehicleId, driverId, ownerId, status: "ASSIGNED" });
};

export const getOwnerTrips = async (ownerId) => {
  return Trip.find({ ownerId, isDeleted: false })
    .populate("vehicleId")
    .populate("driverId", "name email")
    .populate({
      path: "bookingId",
      populate: {
        path: "customerId",
        select: "name email"
      }
    })
    .sort({ createdAt: -1 });
};

export const assignTrip = async (bookingId, driverId) => {
  const booking = await Booking.findById(bookingId);
  if (!booking || booking.status !== "CONFIRMED") {
    throw new Error("Invalid booking");
  }
  return Trip.create({ bookingId, driverId, vehicleId: booking.vehicleId, status: "ASSIGNED" });
};

export const startTrip = async (tripId) => {
  const trip = await Trip.findById(tripId);
  if (!trip) throw new Error("Trip not found");
  trip.status = "ONGOING";
  trip.startedAt = new Date();
  return trip.save();
};

export const completeTrip = async (tripId, actualDistanceKm, pricePerKm) => {
  const trip = await Trip.findById(tripId);
  if (!trip) throw new Error("Trip not found");

  trip.status = "COMPLETED";
  trip.actualDistanceKm = actualDistanceKm;
  trip.totalFare = actualDistanceKm * pricePerKm;
  trip.completedAt = new Date();

  await Booking.findByIdAndUpdate(trip.bookingId, { status: "COMPLETED" });

  const savedTrip = await trip.save();

  // Email (best-effort)
  try {
    const booking = await Booking.findById(trip.bookingId);
    const customer = booking ? await User.findById(booking.customerId) : null;
    const vehicle = await Vehicle.findById(trip.vehicleId);
    if (customer?.email && vehicle) {
      await sendTripCompletedEmail(savedTrip, customer, vehicle);
    }
  } catch (e) {
    console.error("Failed to send trip completion email", e);
  }

  return savedTrip;
};

export const cancelTrip = async (tripId, reason = "") => {
  const trip = await Trip.findById(tripId);
  if (!trip) throw new Error("Trip not found");
  trip.status = "CANCELLED";
  trip.cancelReason = reason;
  const saved = await trip.save();

  // Email (best-effort)
  try {
    const booking = await Booking.findById(trip.bookingId);
    const customer = booking ? await User.findById(booking.customerId) : null;
    const vehicle = await Vehicle.findById(trip.vehicleId);
    if (customer?.email && vehicle) {
      await sendTripCancelledEmail(saved, customer, vehicle);
    }
  } catch (e) {
    console.error("Failed to send trip cancelled email", e);
  }

  return saved;
};

export const getDriverTrips = async (driverId) => {
  return Trip.find({ driverId, isDeleted: false })
    .populate("vehicleId")
    .populate({
      path: "bookingId",
      populate: {
        path: "customerId",
        select: "name email"
      }
    })
    .sort({ createdAt: -1 });
};
