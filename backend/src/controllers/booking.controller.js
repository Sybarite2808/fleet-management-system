import * as BookingService from "../services/booking.service.js";

export const createBooking = async (req, res, next) => {
  try {
    const booking = await BookingService.createBooking(
      req.user.userId,
      req.body
    );
    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

export const myBookings = async (req, res, next) => {
  try {
    const bookings = await BookingService.getCustomerBookings(
      req.user.userId
    );
    res.status(200).json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await BookingService.cancelBooking(
      req.params.id,
      req.user.userId
    );
    res.status(200).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

export const getOwnerPendingBookings = async (req, res, next) => {
  try {
    const bookings = await BookingService.getOwnerPendingBookings(
      req.user.userId
    );
    res.status(200).json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
};

export const confirmBooking = async (req, res, next) => {
  try {
    const result = await BookingService.confirmBooking(
      req.params.id,
      req.user.userId,
      req.body.driverId
    );
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};
