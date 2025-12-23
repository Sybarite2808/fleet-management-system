"use client";
import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface Driver {
  _id: string;
  userId: {
    _id: string;
    name?: string;
    email: string;
  };
  licenseNumber: string;
  assignedVehicles: any[];
  isActive: boolean;
}

interface DriversPageProps {
  session: any;
}

const assignVehicleSchema = z.object({
  vehicleId: z.string().min(1, "Vehicle is required"),
});
type AssignVehicleForm = z.infer<typeof assignVehicleSchema>;

export default function DriversPage({ session }: DriversPageProps) {
  const { data: clientSession } = useSession();
  const accessToken = session?.accessToken || clientSession?.accessToken;
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAssign, setShowAssign] = useState<Driver | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDrivers() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/drivers`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        if (!res.ok) throw new Error("Failed to fetch drivers");
        const data = await res.json();
        setDrivers(data?.data || []);
      } catch (err: any) {
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    if (accessToken) fetchDrivers();
  }, [accessToken]);

  useEffect(() => {
    async function fetchVehicles() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/me`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          setVehicles(data?.data || []);
        }
      } catch (err) {
        // Silent fail for vehicles
      }
    }
    if (accessToken) fetchVehicles();
  }, [accessToken]);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm<AssignVehicleForm>({
    resolver: zodResolver(assignVehicleSchema),
    mode: "onChange",
  });

  async function onAssignVehicle(data: AssignVehicleForm) {
    if (!showAssign) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/drivers/${showAssign._id}/assign`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ driverId: showAssign.userId._id, vehicleId: data.vehicleId }),
      });
      if (!res.ok) throw new Error("Failed to assign vehicle");
      reset();
      setShowAssign(null);
      // Refresh list
      setLoading(true);
      const driversRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/drivers`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const driversData = await driversRes.json();
      setDrivers(driversData?.data || []);
    } catch (err: any) {
      setActionError(err.message || "Unknown error");
    } finally {
      setActionLoading(false);
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Drivers</h1>
      </div>

      {/* Assign Vehicle Modal */}
      <Modal 
        open={!!showAssign} 
        title="Assign Vehicle" 
        onConfirm={handleSubmit(onAssignVehicle)} 
        onCancel={() => { setShowAssign(null); reset(); }} 
        confirmText="Assign" 
        cancelText="Cancel"
      >
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onAssignVehicle)}>
          <div className="mb-2">
            <p className="text-sm text-zinc-600">
              Driver: <strong>{showAssign?.userId?.name || showAssign?.userId?.email}</strong>
            </p>
          </div>
          <select {...register("vehicleId")} className="input" disabled={actionLoading}>
            <option value="">Select Vehicle</option>
            {vehicles.map((v) => (
              <option key={v._id} value={v._id}>{v.name} - {v.type}</option>
            ))}
          </select>
          {errors.vehicleId && <span className="text-red-600 text-xs">{errors.vehicleId.message}</span>}
          {actionError && <ErrorBanner message={actionError} />}
          <Button type="submit" variant="primary" disabled={!isValid || actionLoading}>
            {actionLoading ? "Assigning..." : "Assign"}
          </Button>
        </form>
      </Modal>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} height="180px" />
          ))}
        </div>
      ) : error ? (
        <ErrorBanner message={error} />
      ) : drivers.length === 0 ? (
        <EmptyState title="No drivers found" description="Drivers will appear here once registered." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {drivers.map((driver) => (
            <Card key={driver._id} className="flex flex-col gap-2">
              <div className="font-semibold text-lg">{driver.userId?.name || driver.userId?.email}</div>
              <div className="text-sm text-zinc-600">License: {driver.licenseNumber}</div>
              <div className="text-sm text-zinc-600">
                Status: <Badge variant={driver.isActive ? "success" : "default"}>{driver.isActive ? "Active" : "Inactive"}</Badge>
              </div>
              <div className="text-sm text-zinc-600">
                Vehicles: {driver.assignedVehicles?.length || 0}
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" onClick={() => setShowAssign(driver)}>Assign Vehicle</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
