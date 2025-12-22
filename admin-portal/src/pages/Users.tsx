import { useEffect, useState } from "react";
import AdminGuard from "../auth/AdminGuard";
import { adminFetch } from "../api/adminApi";

export default function Users() {
  const [users, setUsers] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch("/admin/users")
      .then(res => setUsers(res.data))
      .catch(err => setError(err.message));
  }, []);

  return (
    <AdminGuard>
      <h2>Users</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <ul>
        {users.map(u => (
          <li key={u._id}>{u.email} — {u.role}</li>
        ))}
      </ul>
    </AdminGuard>
  );
}
