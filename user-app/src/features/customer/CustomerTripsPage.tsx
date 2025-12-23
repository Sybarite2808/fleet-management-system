"use client";
import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Badge } from "@/components/ui/Badge";
import { useSession } from "next-auth/react";

interface Booking {
  _id: string;
  vehicleId: {
    _id: string;
    name: string;
    type: string;
    pricePerKm: number;
  };
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  pickupLocation: string;
  dropLocation: string;
  estimatedDistanceKm: number;
  estimatedFare: number;
  createdAt: Date;
}

interface CustomerTripsPageProps {
  session: any;
}

export default function CustomerTripsPage({ session }: CustomerTripsPageProps) {
  const { data: clientSession } = useSession();
  const accessToken = session?.accessToken || clientSession?.accessToken;
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBookings() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`http://localhost:5000/api/bookings/me`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        if (!res.ok) throw new Error("Failed to fetch bookings");
        const data = await res.json();
        setBookings(data?.data || []);
      } catch (err: any) {
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    if (accessToken) fetchBookings();
  }, [accessToken]);

  async function cancelBooking(bookingId: string) {
    setActionLoading(bookingId);
    setActionError(null);
    try {
      const res = await fetch(`http://localhost:5000/api/bookings/${bookingId}/cancel`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (!res.ok) throw new Error("Failed to cancel booking");

      // Refresh bookings
      const bookingsRes = await fetch(`http://localhost:5000/api/bookings/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const bookingsData = await bookingsRes.json();
      setBookings(bookingsData?.data || []);
    } catch (err: any) {
      setActionError(err.message || "Unknown error");
    } finally {
      setActionLoading(null);
    }
  }

  // Status badge mapping
  const statusMap: Record<
    string,
    { label: string; variant: "default" | "success" | "warning" | "error" }
  > = {
    PENDING: { label: "Pending", variant: "warning" },
    CONFIRMED: { label: "Confirmed", variant: "success" },
    COMPLETED: { label: "Completed", variant: "success" },
    CANCELLED: { label: "Cancelled", variant: "error" },
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Trips</h1>
      </div>

      {actionError && <ErrorBanner message={actionError} className="mb-4" />}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} height="220px" />
          ))}
        </div>
      ) : error ? (
        <ErrorBanner message={error} />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No trips yet"
          description="Book your first trip to get started."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {bookings.map((booking) => (
            <Card key={booking._id} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-lg">
                  {booking.vehicleId?.name || "Vehicle"}
                </div>
                <Badge variant={statusMap[booking.status]?.variant || "default"}>
                  {statusMap[booking.status]?.label || booking.status}
                </Badge>
              </div>
              <div className="text-sm text-zinc-600">
                Type: {booking.vehicleId?.type || "-"}
              </div>
              <div className="text-sm text-zinc-600">
                <div className="font-medium">From:</div>
                {booking.pickupLocation}
              </div>
              <div className="text-sm text-zinc-600">
                <div className="font-medium">To:</div>
                {booking.dropLocation}
              </div>
              <div className="text-sm text-zinc-600">
                Distance: {booking.estimatedDistanceKm} km
              </div>
              <div className="text-sm font-semibold text-zinc-700">
                Fare: ₹{booking.estimatedFare?.toLocaleString() || 0}
              </div>
              <div className="text-xs text-zinc-500">
                Booked: {new Date(booking.createdAt).toLocaleString()}
              </div>
              {booking.status === "PENDING" && (
                <Button
                  variant="destructive"
                  onClick={() => cancelBooking(booking._id)}
                  disabled={actionLoading === booking._id}
                  className="mt-2"
                >
                  {actionLoading === booking._id ? "Cancelling..." : "Cancel Trip"}
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
