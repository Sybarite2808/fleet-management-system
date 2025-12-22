import { sendMail } from "../utils/mailer.js";

export const sendBookingConfirmationEmail = async (booking, user, vehicle) => {
  const html = `
    <h2>Booking Confirmed</h2>
    <p>Hi ${user.name || user.email},</p>
    <p>Your booking has been confirmed.</p>
    <ul>
      <li>Booking ID: ${booking._id}</li>
      <li>Vehicle: ${vehicle.name}</li>
      <li>Status: ${booking.status}</li>
    </ul>
  `;
  try { await sendMail({ to: user.email, subject: "Booking Confirmed", html }); } catch (e) { console.error("Email error (booking)", e); }
};

export const sendTripCompletedEmail = async (trip, user, vehicle) => {
  const html = `
    <h2>Trip Completed</h2>
    <p>Hi ${user.name || user.email},</p>
    <p>Your trip has been completed.</p>
    <ul>
      <li>Trip ID: ${trip._id}</li>
      <li>Vehicle: ${vehicle.name}</li>
      <li>Fare: ₹${trip.totalFare ?? "N/A"}</li>
    </ul>
  `;
  try { await sendMail({ to: user.email, subject: "Trip Completed", html }); } catch (e) { console.error("Email error (trip completed)", e); }
};

export const sendTripCancelledEmail = async (trip, user, vehicle) => {
  const html = `
    <h2>Trip Cancelled</h2>
    <p>Hi ${user.name || user.email},</p>
    <p>Your trip has been cancelled.</p>
    <ul>
      <li>Trip ID: ${trip._id}</li>
      <li>Vehicle: ${vehicle.name}</li>
      <li>Status: ${trip.status}</li>
    </ul>
  `;
  try { await sendMail({ to: user.email, subject: "Trip Cancelled", html }); } catch (e) { console.error("Email error (trip cancelled)", e); }
};
