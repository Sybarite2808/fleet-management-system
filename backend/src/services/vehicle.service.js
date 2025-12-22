import Vehicle from "../models/Vehicle.js";

export const createVehicle = async (ownerId, payload) => {
  return Vehicle.create({
    ...payload,
    ownerId,
  });
};

export const getOwnerVehicles = async (ownerId) => {
  return Vehicle.find({
    ownerId,
    isDeleted: false,
  });
};

export const updateVehicle = async (vehicleId, ownerId, payload) => {
  const vehicle = await Vehicle.findOne({
    _id: vehicleId,
    ownerId,
    isDeleted: false,
  });

  if (!vehicle) throw new Error("Vehicle not found");

  Object.assign(vehicle, payload);
  return vehicle.save();
};

export const softDeleteVehicle = async (vehicleId, ownerId) => {
  const vehicle = await Vehicle.findOne({
    _id: vehicleId,
    ownerId,
    isDeleted: false,
  });

  if (!vehicle) throw new Error("Vehicle not found");

  vehicle.isDeleted = true;
  vehicle.isAvailable = false;
  return vehicle.save();
};

export const browseVehicles = async (filters = {}) => {
  return Vehicle.find({
    isDeleted: false,
    isAvailable: true,
    ...filters,
  });
};
