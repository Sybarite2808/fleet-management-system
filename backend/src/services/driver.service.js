import Driver from "../models/Driver.js";
import Vehicle from "../models/Vehicle.js";
import User from "../models/User.js";

export const registerDriver = async (userId, payload) => {
  const existing = await Driver.findOne({ userId, isDeleted: false });
  if (existing) throw new Error("Driver already registered");

  return Driver.create({
    userId,
    licenseNumber: payload.licenseNumber,
  });
};

export const assignVehicleToDriver = async (
  ownerId,
  driverId,
  vehicleId
) => {
  const vehicle = await Vehicle.findOne({
    _id: vehicleId,
    ownerId,
    isDeleted: false,
  });

  if (!vehicle) throw new Error("Vehicle not found or unauthorized");

  const driver = await Driver.findOne({
    _id: driverId,
    isDeleted: false,
  });

  if (!driver) throw new Error("Driver not found");

  if (!driver.assignedVehicles.includes(vehicleId)) {
    driver.assignedVehicles.push(vehicleId);
  }

  return driver.save();
};

export const getAvailableVehiclesForDriver = async () => {
  return Vehicle.find({
    isDeleted: false,
    isAvailable: true,
  });
};

export const getDriverProfile = async (userId) => {
  return User.findById(userId);
};

export const listDrivers = async () => {
  return User.find({ role: "DRIVER" }).select("_id email name");
};
