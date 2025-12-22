export const bookingConfirmationTemplate = ({
  name,
  vehicle,
  pickup,
  drop,
}) => `
  <h3>Booking Confirmed</h3>
  <p>Hello ${name},</p>
  <p>Your booking for <b>${vehicle}</b> is confirmed.</p>
  <p><b>Pickup:</b> ${pickup}</p>
  <p><b>Drop:</b> ${drop}</p>
`;

export const tripCompletionTemplate = ({
  name,
  fare,
  distance,
}) => `
  <h3>Trip Completed</h3>
  <p>Hello ${name},</p>
  <p>Your trip is completed.</p>
  <p><b>Distance:</b> ${distance} km</p>
  <p><b>Total Fare:</b> ₹${fare}</p>
`;

export const tripCancelledTemplate = ({ name }) => `
  <h3>Trip Cancelled</h3>
  <p>Hello ${name},</p>
  <p>Your trip has been cancelled.</p>
`;
