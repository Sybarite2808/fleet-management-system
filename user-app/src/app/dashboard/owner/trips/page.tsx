"use client";
import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

export default function OwnerTripsPage() {
  const { data: session, status } = useSession();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [trips, setTrips] = useState<any[]>([]);
  const [vehicleId, setVehicleId] = useState("");
  const [driverId, setDriverId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const canAssign = !!vehicleId && !!driverId && !loading;

  const fetchVehicles = useCallback(async () => {
    if (!(session as any)?.accessToken) return;
    const res = await fetch(`${API_URL}/vehicles/me`, {
      headers: { Authorization: `Bearer ${(session as any).accessToken}` },
      cache: "no-store",
    });
    const json = await res.json();
    setVehicles(Array.isArray(json.data) ? json.data : []);
  }, [session]);

  const fetchDrivers = useCallback(async () => {
    if (!(session as any)?.accessToken) return;
    const res = await fetch(`${API_URL}/drivers`, {
      headers: { Authorization: `Bearer ${(session as any).accessToken}` },
      cache: "no-store",
    });
    const json = await res.json();
    setDrivers(Array.isArray(json.data) ? json.data : []);
  }, [session]);

  const fetchTrips = useCallback(async () => {
    if (!(session as any)?.accessToken) return;
    const res = await fetch(`${API_URL}/trips/owner`, {
      headers: { Authorization: `Bearer ${(session as any).accessToken}` },
      cache: "no-store",
    });
    const json = await res.json();
    setTrips(Array.isArray(json.data) ? json.data : []);
  }, [session]);

  const assignTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleId || !driverId) return;
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`${API_URL}/trips`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(session as any).accessToken}`,
        },
        body: JSON.stringify({ vehicleId, driverId }),
      });
      if (!res.ok) throw new Error(await res.text());
      setVehicleId("");
      setDriverId("");
      await fetchTrips();
    } catch (e: any) {
      setError(e.message || "Failed to assign trip");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchVehicles();
      fetchDrivers();
      fetchTrips();
    }
  }, [status, fetchVehicles, fetchDrivers, fetchTrips]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Owner Trips</h1>
        <p className="text-muted-foreground">Assign vehicles to drivers and view assignments</p>
      </div>

      {error && (
        <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive rounded-md">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Assign Trip</CardTitle>
          <CardDescription>Select a vehicle and a driver</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={assignTrip} className="flex items-end gap-3 flex-wrap">
            <div className="space-y-1">
              <label className="text-sm font-medium">Vehicle</label>
              <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} className="h-10 border rounded-md px-3">
                <option value="">Select Vehicle</option>
                {vehicles.map((v) => (
                  <option key={v._id} value={v._id}>{v.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Driver</label>
              <select value={driverId} onChange={(e) => setDriverId(e.target.value)} className="h-10 border rounded-md px-3">
                <option value="">Select Driver</option>
                {drivers.map((d) => (
                  <option key={d._id} value={d._id}>{d.name || d.email}</option>
                ))}
              </select>
            </div>
            <Button type="submit" disabled={!canAssign}>
              {loading ? "Assigning..." : "Assign"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assigned Trips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {trips.map((t) => (
              <div key={t._id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Vehicle: {t.vehicleId?.name || t.vehicleId}</p>
                  <p className="text-sm text-muted-foreground">Driver: {t.driverId?.name || t.driverId}</p>
                </div>
                <div className="text-sm">Status: {t.status}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
