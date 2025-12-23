"use client";
import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface OwnerTripsPageProps {
  session: any;
}

export default function OwnerTripsPage({ session }: OwnerTripsPageProps) {
  const { data: clientSession } = useSession();
  const accessToken = session?.accessToken || clientSession?.accessToken;

  // KPI state
  const [kpiLoading, setKpiLoading] = useState(true);
  const [kpiError, setKpiError] = useState<string | null>(null);
  const [kpi, setKpi] = useState<{ revenue: number; bookings: number; cancellations: number } | null>(null);

  // Vehicles & Drivers for assign form
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [assignLoading, setAssignLoading] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [showAssign, setShowAssign] = useState(false);

  // Trips list
  const [trips, setTrips] = useState<any[]>([]);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [tripsError, setTripsError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);

  // Fetch KPIs
  useEffect(() => {
    async function fetchKpi() {
      setKpiLoading(true);
      setKpiError(null);
      try {
        // No analytics endpoint exists, calculate from trips
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/trips/owner`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!res.ok) throw new Error("Failed to fetch trips");
        const data = await res.json();
        const allTrips = data?.data || [];
        const revenue = allTrips.reduce((sum: number, t: any) => sum + (t.totalFare || 0), 0);
        const bookings = allTrips.length;
        const cancellations = allTrips.filter((t: any) => t.status === "CANCELLED").length;
        setKpi({ revenue, bookings, cancellations });
      } catch (err: any) {
        setKpiError(err.message || "Unknown error");
      } finally {
        setKpiLoading(false);
      }
    }
    if (accessToken) fetchKpi();
  }, [accessToken]);

  // Fetch vehicles & drivers for assign form
  useEffect(() => {
    async function fetchData() {
      const vRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const vData = vRes.ok ? await vRes.json() : null;
      setVehicles(vData?.data || []);
      const dRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/drivers`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const dData = dRes.ok ? await dRes.json() : null;
      setDrivers(dData?.data || []);
    }
    if (accessToken) fetchData();
  }, [accessToken]);

  // Fetch trips
  useEffect(() => {
    async function fetchTrips() {
      setTripsLoading(true);
      setTripsError(null);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/trips/owner`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!res.ok) throw new Error("Failed to fetch trips");
        const data = await res.json();
        setTrips(data?.data || []);
        setPageCount(1); // No pagination in backend yet
      } catch (err: any) {
        setTripsError(err.message || "Unknown error");
      } finally {
        setTripsLoading(false);
      }
    }
    if (accessToken) fetchTrips();
  }, [accessToken, page]);

  // Assign Trip form
  const assignSchema = z.object({
    vehicleId: z.string().min(1, "Vehicle required"),
    driverId: z.string().min(1, "Driver required"),
  });
  type AssignForm = z.infer<typeof assignSchema>;
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm<AssignForm>({ resolver: zodResolver(assignSchema), mode: "onChange" });

  async function onAssign(data: AssignForm) {
    setAssignLoading(true);
    setAssignError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/trips`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to assign trip");
      reset();
      setShowAssign(false);
      // Refresh trips
      setTripsLoading(true);
      const tripsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/trips/owner`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const tripsData = await tripsRes.json();
      setTrips(tripsData?.data || []);
    } catch (err: any) {
      setAssignError(err.message || "Unknown error");
    } finally {
      setAssignLoading(false);
      setTripsLoading(false);
    }
  }

  // Status badge mapping
  const statusMap: Record<string, { label: string; variant: any }> = {
    ASSIGNED: { label: "Assigned", variant: "default" },
    ONGOING: { label: "Ongoing", variant: "success" },
    COMPLETED: { label: "Completed", variant: "success" },
    CANCELLED: { label: "Cancelled", variant: "error" },
  };

  return (
    <div className="max-w-6xl mx-auto py-8">
      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        {kpiLoading ? (
          [1, 2, 3].map((i) => <Skeleton key={i} height="100px" />)
        ) : kpiError ? (
          <ErrorBanner message={kpiError} />
        ) : (
          <>
            <Card>
              <div className="text-sm text-zinc-500 mb-1">Total Revenue</div>
              <div className="text-2xl font-bold">₹{kpi?.revenue.toLocaleString()}</div>
            </Card>
            <Card>
              <div className="text-sm text-zinc-500 mb-1">Total Bookings</div>
              <div className="text-2xl font-bold">{kpi?.bookings}</div>
            </Card>
            <Card>
              <div className="text-sm text-zinc-500 mb-1">Total Cancellations</div>
              <div className="text-2xl font-bold">{kpi?.cancellations}</div>
            </Card>
          </>
        )}
      </div>
      {/* Assign Trip Button & Modal */}
      <div className="flex justify-end mb-6">
        <Button variant="primary" onClick={() => setShowAssign(true)}>Assign Trip</Button>
      </div>
      <Modal open={showAssign} title="Assign Trip" onConfirm={handleSubmit(onAssign)} onCancel={() => { setShowAssign(false); reset(); }} confirmText="Assign" cancelText="Cancel">
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onAssign)}>
          <select {...register("vehicleId")} className="input" disabled={assignLoading}>
            <option value="">Select Vehicle</option>
            {vehicles.map((v) => (
              <option key={v._id} value={v._id}>{v.name}</option>
            ))}
          </select>
          {errors.vehicleId && <span className="text-red-600 text-xs">{errors.vehicleId.message}</span>}
          <select {...register("driverId")} className="input" disabled={assignLoading}>
            <option value="">Select Driver</option>
            {drivers.map((d) => (
              <option key={d._id} value={d._id}>{d.name || d.email}</option>
            ))}
          </select>
          {errors.driverId && <span className="text-red-600 text-xs">{errors.driverId.message}</span>}
          {assignError && <ErrorBanner message={assignError} />}
          <Button type="submit" variant="primary" disabled={!isValid || assignLoading}>
            {assignLoading ? "Assigning..." : "Assign"}
          </Button>
        </form>
      </Modal>
      {/* Trips List */}
      <div className="mb-6">
        {tripsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => <Skeleton key={i} height="120px" />)}
          </div>
        ) : tripsError ? (
          <ErrorBanner message={tripsError} />
        ) : trips.length === 0 ? (
          <EmptyState title="No trips found" description="Assign a trip to get started." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <Card key={trip._id} className="flex flex-col gap-2">
                <div className="font-semibold text-lg">{trip.vehicleId?.name || "Vehicle"}</div>
                <div className="text-sm text-zinc-600">Driver: {trip.driverId?.name || trip.driverId?.email || "Driver"}</div>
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
                  </>
                )}
                <div className="flex items-center gap-2">
                  <Badge variant={statusMap[trip.status]?.variant || "default"}>{statusMap[trip.status]?.label || trip.status}</Badge>
                  <span className="text-xs text-zinc-500">{new Date(trip.createdAt).toLocaleDateString()}</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
      <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
    </div>
  );
}
