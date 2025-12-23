import { getServerSession } from "next-auth";
import { authOptions } from "../../api/auth/[...nextauth]/route";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import React from "react";

async function fetchWithAuth(url: string, accessToken: string) {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("API Error");
  return res.json();
}

export default async function OwnerDashboardPage() {
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken;
  let vehicles = null;
  let trips = null;
  let analytics = null;
  let error = null;

  if (!accessToken) {
    return <ErrorBanner message="Not authenticated" />;
  }

  try {
    const [vehiclesRes, tripsRes, analyticsRes] = await Promise.all([
      fetchWithAuth(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/me`, accessToken),
      fetchWithAuth(`${process.env.NEXT_PUBLIC_API_URL}/trips/owner`, accessToken),
      fetchWithAuth(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/analytics`, accessToken),
    ]);
    vehicles = vehiclesRes?.data || [];
    trips = tripsRes?.data || [];
    analytics = analyticsRes?.data || null;
  } catch (e: any) {
    error = e.message || "Failed to load dashboard data.";
  }

  // KPIs
  const totalVehicles = vehicles ? vehicles.length : 0;
  const totalTrips = trips ? trips.length : 0;
  const completedTrips = trips ? trips.filter((t: any) => t.status === "COMPLETED").length : 0;
  const cancelledTrips = trips ? trips.filter((t: any) => t.status === "CANCELLED").length : 0;

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Owner Dashboard</h1>
      {error ? (
        <ErrorBanner message={error} />
      ) : (
        <>
          {/* Earnings Section */}
          {analytics && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
              <Card className="col-span-1 sm:col-span-1">
                <div className="text-sm text-zinc-500 mb-1">Total Revenue</div>
                <div className="text-2xl font-bold text-zinc-900">₹{analytics.totalRevenue?.toLocaleString() || 0}</div>
                <div className="text-xs text-zinc-400 mt-1">From completed trips</div>
              </Card>
              <Card className="col-span-1 sm:col-span-1 bg-blue-50 border-blue-200">
                <div className="text-sm text-blue-700 mb-1">Your Earnings (45%)</div>
                <div className="text-2xl font-bold text-blue-600">₹{analytics.ownerEarnings?.toLocaleString() || 0}</div>
                <div className="text-xs text-blue-600 mt-1">Your share from trips</div>
              </Card>
              <Card className="col-span-1 sm:col-span-1">
                <div className="text-sm text-zinc-500 mb-1">Completed Trips</div>
                <div className="text-2xl font-bold text-green-600">{analytics.totalTrips || 0}</div>
                <div className="text-xs text-zinc-400 mt-1">Successfully completed</div>
              </Card>
            </div>
          )}

          {/* Fleet Overview Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <div className="text-sm text-zinc-500 mb-1">Total Vehicles</div>
              <div className="text-2xl font-bold">{vehicles ? totalVehicles : <Skeleton width="3rem" height="2rem" />}</div>
            </Card>
            <Card>
              <div className="text-sm text-zinc-500 mb-1">Total Trips</div>
              <div className="text-2xl font-bold">{trips ? totalTrips : <Skeleton width="3rem" height="2rem" />}</div>
            </Card>
            <Card>
              <div className="text-sm text-zinc-500 mb-1">Completed Trips</div>
              <div className="text-2xl font-bold">{trips ? completedTrips : <Skeleton width="3rem" height="2rem" />}</div>
            </Card>
            <Card>
              <div className="text-sm text-zinc-500 mb-1">Cancelled Trips</div>
              <div className="text-2xl font-bold">{trips ? cancelledTrips : <Skeleton width="3rem" height="2rem" />}</div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
