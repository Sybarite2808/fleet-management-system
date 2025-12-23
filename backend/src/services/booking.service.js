import Booking from "../models/Booking.js";
import Vehicle from "../models/Vehicle.js";
import User from "../models/User.js";
import Trip from "../models/Trip.js";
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
    status: "PENDING", // Changed from CONFIRMED to PENDING
  });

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

// Get all pending bookings for owner's vehicles
export const getOwnerPendingBookings = async (ownerId) => {
  // Get all owner's vehicles
  const vehicles = await Vehicle.find({ ownerId, isDeleted: false }).select("_id");
  const vehicleIds = vehicles.map(v => v._id);

  // Get all pending bookings for those vehicles
  return Booking.find({
    vehicleId: { $in: vehicleIds },
    status: "PENDING",
    isDeleted: false,
  })
    .populate("vehicleId")
    .populate("customerId", "name email")
    .sort({ createdAt: -1 });
};

// Confirm booking and assign driver (creates a trip)
export const confirmBooking = async (bookingId, ownerId, driverId) => {
  const booking = await Booking.findById(bookingId).populate("vehicleId");
  
  if (!booking) throw new Error("Booking not found");
  if (booking.status !== "PENDING") throw new Error("Booking is not pending");

  // Verify vehicle belongs to owner
  const vehicle = await Vehicle.findOne({ 
    _id: booking.vehicleId._id, 
    ownerId, 
    isDeleted: false 
  });
  if (!vehicle) throw new Error("Vehicle not found or not owned by you");

  // Verify driver exists and is available
  const driver = await User.findById(driverId);
  if (!driver || driver.role !== "DRIVER") throw new Error("Invalid driver");

  // Check if driver has active trips
  const activeTrip = await Trip.findOne({ 
    driverId, 
    status: { $in: ["ASSIGNED", "ONGOING"] },
    isDeleted: false
  });
  if (activeTrip) throw new Error("Driver already has an active trip");

  // Update booking status
  booking.status = "CONFIRMED";
  await booking.save();

  // Create trip
  const trip = await Trip.create({
    bookingId: booking._id,
    vehicleId: booking.vehicleId._id,
    driverId,
    ownerId,
    status: "ASSIGNED",
  });

  // Send confirmation email (best-effort)
  try {
    const customer = await User.findById(booking.customerId);
    await sendBookingConfirmationEmail(booking, customer, vehicle);
  } catch (e) {
    console.error("Failed to send booking confirmation email", e);
  }

  return { booking, trip };
};
