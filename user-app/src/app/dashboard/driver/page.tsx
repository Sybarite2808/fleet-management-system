"use client";
import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

export default function DriverDashboard() {
  const { data: session, status } = useSession();
  const [trips, setTrips] = useState<any[]>([]);
  const [error, setError] = useState("");

  const fetchTrips = useCallback(async () => {
    if (!(session as any)?.accessToken) return;
    try {
      setError("");
      const res = await fetch(`${API_URL}/trips/driver`, {
        headers: { Authorization: `Bearer ${(session as any).accessToken}` },
        cache: "no-store",
      });
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      setTrips(Array.isArray(json.data) ? json.data : []);
    } catch (e: any) {
      setError(e.message || "Failed to load trips");
    }
  }, [session]);

  useEffect(() => {
    if (status === "authenticated") {
      fetchTrips();
    }
  }, [status, fetchTrips]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Driver</h1>
        <p className="text-muted-foreground">View assigned trips</p>
      </div>

      {error && (
        <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive rounded-md">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>My Trips</CardTitle>
          <CardDescription>Assigned trips</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {trips.map((t) => (
              <div key={t._id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{t.vehicleId?.name || t.vehicleId}</p>
                  <p className="text-sm text-muted-foreground">Status: {t.status}</p>
                </div>
              </div>
            ))}
            {trips.length === 0 && (
              <div className="text-sm text-muted-foreground">No trips assigned yet.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
