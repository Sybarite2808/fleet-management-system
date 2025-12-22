import AdminGuard from "../auth/AdminGuard";

export default function Dashboard() {
  return (
    <AdminGuard>
      <h1>Admin Dashboard</h1>

      <nav style={{ marginBottom: 20 }}>
        <a href="/users">Users</a> |{" "}
        <a href="/vehicles">Vehicles</a> |{" "}
        <a href="/trips">Trips</a> |{" "}
        <a href="/bookings">Bookings</a>
      </nav>

      <p>Select a section</p>
    </AdminGuard>
  );
}
