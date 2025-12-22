import { useEffect, useState } from "react";
import AdminGuard from "../auth/AdminGuard";
import { adminFetch } from "../api/adminApi";

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<any[]>([]);

  useEffect(() => {
    adminFetch("/admin/vehicles").then(res => setVehicles(res.data));
  }, []);

  return (
    <AdminGuard>
      <h2>Vehicles</h2>
      <ul>
        {vehicles.map(v => (
          <li key={v._id}>
            {v.name} — ₹{v.pricePerKm}/km
          </li>
        ))}
      </ul>
    </AdminGuard>
  );
}
