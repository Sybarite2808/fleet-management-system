import mongoose from "mongoose";

const tripSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
    },

    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },

    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["ASSIGNED", "ONGOING", "COMPLETED", "CANCELLED"],
      default: "ASSIGNED",
    },

    startedAt: {
      type: Date,
    },

    completedAt: {
      type: Date,
    },

    actualDistanceKm: {
      type: Number,
    },

    totalFare: {
      type: Number,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Trip", tripSchema);
