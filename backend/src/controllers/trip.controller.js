import * as TripService from "../services/trip.service.js";

export const assignTrip = async (req, res, next) => {
  try {
    const trip = await TripService.assignTrip(
      req.body.bookingId,
      req.body.driverId
    );
    res.status(201).json({ success: true, data: trip });
  } catch (err) {
    next(err);
  }
};

export const assignTripForOwner = async (req, res, next) => {
  try {
    const trip = await TripService.assignTripForOwner({
      vehicleId: req.body.vehicleId,
      driverId: req.body.driverId,
      ownerId: req.user.userId,
    });
    res.status(201).json({ success: true, data: trip });
  } catch (err) {
    next(err);
  }
};

export const getOwnerTrips = async (req, res, next) => {
  try {
    const trips = await TripService.getOwnerTrips(req.user.userId);
    res.status(200).json({ success: true, data: trips });
  } catch (err) {
    next(err);
  }
};

export const startTrip = async (req, res, next) => {
  try {
    const trip = await TripService.startTrip(req.params.id);
    res.status(200).json({ success: true, data: trip });
  } catch (err) {
    next(err);
  }
};

export const completeTrip = async (req, res, next) => {
  try {
    const trip = await TripService.completeTrip(
      req.params.id,
      req.body.actualDistanceKm,
      req.body.pricePerKm
    );
    res.status(200).json({ success: true, data: trip });
  } catch (err) {
    next(err);
  }
};

export const myTrips = async (req, res, next) => {
  try {
    const trips = await TripService.getDriverTrips(req.user.userId);
    res.status(200).json({ success: true, data: trips });
  } catch (err) {
    next(err);
  }
};

export const driverTrips = async (req, res, next) => {
  try {
    const trips = await TripService.getDriverTrips(req.user.userId);
    res.status(200).json({ success: true, data: trips });
  } catch (err) {
    next(err);
  }
};
