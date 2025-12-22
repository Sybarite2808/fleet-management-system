"use client";
import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, ShoppingCart } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function CustomerDashboardPage() {
  const { data: session, status } = useSession();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [isVehiclesLoading, setIsVehiclesLoading] = useState(true);
  const [isBookingsLoading, setIsBookingsLoading] = useState(true);
  const [bookingVehicleId, setBookingVehicleId] = useState<string | null>(null);

  const fetchVehicles = useCallback(async () => {
    try {
      setError("");
      setIsVehiclesLoading(true);
      const res = await fetch(`${API_URL}/vehicles`, { cache: "no-store" });
      const json = await res.json();
      setVehicles(Array.isArray(json.data) ? json.data : []);
    } catch (e: any) {
      setError(e.message || "Failed to load vehicles");
    } finally {
      setIsVehiclesLoading(false);
    }
  }, []);

  const fetchBookings = useCallback(async () => {
    if (!(session as any)?.accessToken) return;
    try {
      setError("");
      setIsBookingsLoading(true);
      const res = await fetch(`${API_URL}/bookings/me`, {
        headers: { Authorization: `Bearer ${(session as any).accessToken}` },
        cache: "no-store",
      });
      const json = await res.json();
      setBookings(Array.isArray(json.data) ? json.data : []);
    } catch (e: any) {
      setError(e.message || "Failed to load bookings");
    } finally {
      setIsBookingsLoading(false);
    }
  }, [session]);

  const bookVehicle = async (vehicleId: string) => {
    if (!(session as any)?.accessToken) return;
    try {
      setBookingVehicleId(vehicleId);
      setError("");
      const res = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(session as any).accessToken}`,
        },
        body: JSON.stringify({ vehicleId, estimatedDistanceKm: 10, pickupLocation: "A", dropLocation: "B" }),
      });
      if (!res.ok) throw new Error(await res.text());
      await fetchBookings();
    } catch (e: any) {
      setError(e.message || "Failed to create booking");
    } finally {
      setBookingVehicleId(null);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  useEffect(() => {
    if (status === "authenticated") {
      fetchBookings();
    }
  }, [status, fetchBookings]);

  const badgeClass = (status: string) => {
    const base = "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border";
    switch (status) {
      case "CONFIRMED":
        return `${base} border-emerald-300 text-emerald-700 bg-emerald-50`;
      case "CANCELLED":
        return `${base} border-rose-300 text-rose-700 bg-rose-50`;
      case "COMPLETED":
        return `${base} border-blue-300 text-blue-700 bg-blue-50`;
      default:
        return `${base} border-muted text-muted-foreground`;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Customer</h1>
        <p className="text-muted-foreground">Browse and book available vehicles</p>
      </div>

      {error && (
        <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive rounded-md">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Browse Vehicles</CardTitle>
          <CardDescription>Select a vehicle to book</CardDescription>
        </CardHeader>
        <CardContent>
          {isVehiclesLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="border rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-muted" />
                    <div className="space-y-2 w-full">
                      <div className="h-4 bg-muted rounded w-1/2" />
                      <div className="h-3 bg-muted rounded w-1/3" />
                    </div>
                  </div>
                  <div className="h-9 bg-muted rounded mt-4" />
                </div>
              ))}
            </div>
          ) : vehicles.length === 0 ? (
            <div className="text-sm text-muted-foreground">No vehicles available right now.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {vehicles.map((v) => (
                <div key={v._id} className="border rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Car className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{v.name}</p>
                      <p className="text-sm text-muted-foreground">{formatINR(Number(v.pricePerKm))}/km</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Button className="w-full" onClick={() => bookVehicle(v._id)} disabled={bookingVehicleId === v._id}>
                      <ShoppingCart className="h-4 w-4" />
                      {bookingVehicleId === v._id ? "Booking..." : "Book"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          {isBookingsLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-2 w-2/3">
                    <div className="h-4 bg-muted rounded w-1/2" />
                    <div className="h-3 bg-muted rounded w-1/3" />
                  </div>
                  <div className="h-4 bg-muted rounded w-24" />
                </div>
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-sm text-muted-foreground">You have no bookings yet.</div>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b._id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">{b.vehicleId?.name || b.vehicleId}</p>
                    <p className="mt-1">
                      <span className={badgeClass(b.status)}>{b.status}</span>
                    </p>
                  </div>
                  <div className="text-sm">Fare: {formatINR(Number(b.estimatedFare || 0))}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
