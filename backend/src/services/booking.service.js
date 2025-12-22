import Booking from "../models/Booking.js";
import Vehicle from "../models/Vehicle.js";
import User from "../models/User.js";
import { sendBookingConfirmationEmail } from "./email.service.js";

export const createBooking = async (userId, payload) => {
  const vehicle = await Vehicle.findOne({
    _id: payload.vehicleId,
    isDeleted: false,
    isAvailable: true,
  });

  if (!vehicle) {
    throw new Error("Vehicle not available");
  }

  const estimatedFare =
    payload.estimatedDistanceKm * vehicle.pricePerKm;

  const booking = await Booking.create({
    customerId: userId,
    vehicleId: payload.vehicleId,
    pickupLocation: payload.pickupLocation,
    dropLocation: payload.dropLocation,
    estimatedDistanceKm: payload.estimatedDistanceKm,
    estimatedFare,
    status: "CONFIRMED",
  });

  // Email (best-effort)
  try {
    const customer = await User.findById(userId);
    await sendBookingConfirmationEmail(booking, customer, vehicle);
  } catch (e) {
    console.error("Failed to send booking confirmation email", e);
  }

  return booking;
};

export const getCustomerBookings = async (userId) => {
  return Booking.find({
    customerId: userId,
    isDeleted: false,
  }).populate("vehicleId");
};

export const cancelBooking = async (bookingId, userId) => {
  const booking = await Booking.findOne({
    _id: bookingId,
    customerId: userId,
  });

  if (!booking) throw new Error("Booking not found");

  booking.status = "CANCELLED";
  const saved = await booking.save();

  // Email (best-effort)
  try {
    const customer = await User.findById(userId);
    const vehicle = await Vehicle.findById(saved.vehicleId);
    const { sendTripCancelledEmail } = await import("./email.service.js");
    await sendTripCancelledEmail(
      { _id: saved._id, status: saved.status },
      customer,
      vehicle
    );
  } catch (e) {
    console.error("Failed to send trip cancelled email", e);
  }

  return saved;
};
