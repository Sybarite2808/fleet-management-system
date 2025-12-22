import { useEffect, useState } from "react";
import AdminGuard from "../auth/AdminGuard";
import { adminFetch } from "../api/adminApi";

export default function Bookings() {
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    adminFetch("/admin/bookings").then(res => setBookings(res.data));
  }, []);

  return (
    <AdminGuard>
      <h2>Bookings</h2>
      <ul>
        {bookings.map(b => (
          <li key={b._id}>
            {b.vehicle?.name} — ₹{b.fare} — {b.status}
          </li>
        ))}
      </ul>
    </AdminGuard>
  );
}
