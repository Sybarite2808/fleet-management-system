import { getServerSession } from "next-auth";
import { authOptions } from "../../api/auth/[...nextauth]/route";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { EmptyState } from "@/components/ui/EmptyState";

async function fetchWithAuth(url: string, accessToken: string) {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("API Error");
  return res.json();
}

export default async function CustomerDashboardPage() {
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken;
  let bookings = null;
  let error = null;

  if (!accessToken) {
    return <ErrorBanner message="Not authenticated" />;
  }

  try {
    const bookingsRes = await fetchWithAuth(`http://localhost:5000/api/bookings/me`, accessToken);
    bookings = bookingsRes?.data || [];
  } catch (e: any) {
    error = e.message || "Failed to load dashboard data.";
  }

  // KPIs
  const totalTrips = bookings ? bookings.length : 0;
  const completedTrips = bookings ? bookings.filter((b: any) => b.status === "COMPLETED").length : 0;
  const cancelledTrips = bookings ? bookings.filter((b: any) => b.status === "CANCELLED").length : 0;
  const upcomingTrips = bookings ? bookings.filter((b: any) => b.status === "PENDING" || b.status === "CONFIRMED").length : 0;

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Customer Dashboard</h1>
      {error ? (
        <ErrorBanner message={error} />
      ) : totalTrips === 0 ? (
        <EmptyState title="No trips yet" description="Book your first trip to get started." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <div className="text-sm text-zinc-500 mb-1">Total Trips</div>
            <div className="text-2xl font-bold">{bookings ? totalTrips : <Skeleton width="3rem" height="2rem" />}</div>
          </Card>
          <Card>
            <div className="text-sm text-zinc-500 mb-1">Completed Trips</div>
            <div className="text-2xl font-bold">{bookings ? completedTrips : <Skeleton width="3rem" height="2rem" />}</div>
          </Card>
          <Card>
            <div className="text-sm text-zinc-500 mb-1">Cancelled Trips</div>
            <div className="text-2xl font-bold">{bookings ? cancelledTrips : <Skeleton width="3rem" height="2rem" />}</div>
          </Card>
          <Card>
            <div className="text-sm text-zinc-500 mb-1">Upcoming Trips</div>
            <div className="text-2xl font-bold">{bookings ? upcomingTrips : <Skeleton width="3rem" height="2rem" />}</div>
          </Card>
        </div>
      )}
    </div>
  );
}
