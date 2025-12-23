"use client";
import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Badge } from "@/components/ui/Badge";
import { useSession } from "next-auth/react";

interface Trip {
  _id: string;
  vehicleId: {
    _id: string;
    name: string;
    type: string;
    pricePerKm: number;
  };
  bookingId?: {
    _id: string;
    customerId: {
      _id: string;
      name: string;
      email: string;
    };
    pickupLocation: string;
    dropLocation: string;
    estimatedDistanceKm: number;
  };
  status: "ASSIGNED" | "ONGOING" | "COMPLETED" | "CANCELLED";
  startedAt?: Date;
  completedAt?: Date;
  actualDistanceKm?: number;
  totalFare?: number;
  createdAt: Date;
}

interface DriverTripsPageProps {
  session: any;
}

export default function DriverTripsPage({ session }: DriverTripsPageProps) {
  const { data: clientSession } = useSession();
  const accessToken = session?.accessToken || clientSession?.accessToken;
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTrips() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`http://localhost:5000/api/trips/driver`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        if (!res.ok) throw new Error("Failed to fetch trips");
        const data = await res.json();
        setTrips(data?.data || []);
      } catch (err: any) {
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    if (accessToken) fetchTrips();
  }, [accessToken]);

  async function updateTripStatus(tripId: string, newStatus: string) {
    setActionLoading(tripId);
    setActionError(null);
    try {
      let res;
      if (newStatus === "ONGOING") {
        res = await fetch(`http://localhost:5000/api/trips/${tripId}/start`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        });
      } else if (newStatus === "COMPLETED") {
        // Find the trip to get actual distance and price per km
        const trip = trips.find((t) => t._id === tripId);
        const actualDistanceKm = trip?.bookingId?.estimatedDistanceKm || 0;
        const pricePerKm = trip?.vehicleId?.pricePerKm || 0;
        
        res = await fetch(`http://localhost:5000/api/trips/${tripId}/complete`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ actualDistanceKm, pricePerKm }),
        });
      } else {
        throw new Error("Status update not supported");
      }
      
      if (!res.ok) throw new Error("Failed to update trip status");
      
      // Refresh trips
      const tripsRes = await fetch(`http://localhost:5000/api/trips/driver`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const tripsData = await tripsRes.json();
      setTrips(tripsData?.data || []);
    } catch (err: any) {
      setActionError(err.message || "Unknown error");
    } finally {
      setActionLoading(null);
    }
  }

  // Status badge mapping
  const statusMap: Record<string, { label: string; variant: "default" | "success" | "warning" | "error" }> = {
    ASSIGNED: { label: "Assigned", variant: "default" },
    ONGOING: { label: "Ongoing", variant: "warning" },
    COMPLETED: { label: "Completed", variant: "success" },
    CANCELLED: { label: "Cancelled", variant: "error" },
  };

  // Determine which actions are allowed based on status
  function getAvailableActions(status: string) {
    switch (status) {
      case "ASSIGNED":
        return [
          { label: "Start Trip", status: "ONGOING", variant: "primary" as const },
        ];
      case "ONGOING":
        return [
          { label: "Complete Trip", status: "COMPLETED", variant: "primary" as const },
        ];
      case "COMPLETED":
      case "CANCELLED":
        return [];
      default:
        return [];
    }
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Trips</h1>
      </div>

      {actionError && <ErrorBanner message={actionError} className="mb-4" />}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} height="200px" />
          ))}
        </div>
      ) : error ? (
        <ErrorBanner message={error} />
      ) : trips.length === 0 ? (
        <EmptyState title="No trips assigned" description="You don't have any trips assigned yet." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {trips.map((trip) => {
            const actions = getAvailableActions(trip.status);
            return (
              <Card key={trip._id} className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-lg">{trip.vehicleId?.name || "Vehicle"}</div>
                  <Badge variant={statusMap[trip.status]?.variant || "default"}>
                    {statusMap[trip.status]?.label || trip.status}
                  </Badge>
                </div>
                <div className="text-sm text-zinc-600">Type: {trip.vehicleId?.type || "-"}</div>
                {trip.bookingId?.customerId && (
                  <div className="text-sm text-zinc-600">
                    Customer: {trip.bookingId.customerId.name || trip.bookingId.customerId.email}
                  </div>
                )}
                {trip.bookingId && (
                  <>
                    <div className="text-xs text-zinc-500">
                      From: {trip.bookingId.pickupLocation}
                    </div>
                    <div className="text-xs text-zinc-500">
                      To: {trip.bookingId.dropLocation}
                    </div>
                    <div className="text-xs text-zinc-500">
                      Distance: {trip.bookingId.estimatedDistanceKm} km
                    </div>
                  </>
                )}
                <div className="text-sm text-zinc-600">
                  Date: {new Date(trip.createdAt).toLocaleDateString()}
                </div>
                {trip.startedAt && (
                  <div className="text-sm text-zinc-600">
                    Started: {new Date(trip.startedAt).toLocaleString()}
                  </div>
                )}
                {trip.completedAt && (
                  <div className="text-sm text-zinc-600">
                    Completed: {new Date(trip.completedAt).toLocaleString()}
                  </div>
                )}
                {trip.totalFare && (
                  <div className="text-sm font-semibold text-zinc-700">
                    Fare: ₹{trip.totalFare.toLocaleString()}
                  </div>
                )}
                {actions.length > 0 && (
                  <div className="flex gap-2 mt-2">
                    {actions.map((action) => (
                      <Button
                        key={action.status}
                        variant={action.variant}
                        onClick={() => updateTripStatus(trip._id, action.status)}
                        disabled={actionLoading === trip._id}
                        className="flex-1"
                      >
                        {actionLoading === trip._id ? "Updating..." : action.label}
                      </Button>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
