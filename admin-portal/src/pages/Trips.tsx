import { useEffect, useState } from "react";
import AdminGuard from "../auth/AdminGuard";
import { adminFetch } from "../api/adminApi";

export default function Trips() {
  const [trips, setTrips] = useState<any[]>([]);

  useEffect(() => {
    adminFetch("/admin/trips").then(res => setTrips(res.data));
  }, []);

  return (
    <AdminGuard>
      <h2>Trips</h2>
      <ul>
        {trips.map(t => (
          <li key={t._id}>
            {t.vehicle?.name} — {t.status}
          </li>
        ))}
      </ul>
    </AdminGuard>
  );
}
