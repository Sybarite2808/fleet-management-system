"use client";
import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Modal } from "@/components/ui/Modal";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface Vehicle {
  _id: string;
  name: string;
  type: string;
  pricePerKm: number;
  isAvailable?: boolean;
  isDeleted?: boolean;
}

interface VehiclesPageProps {
  session: any;
}

const vehicleSchema = z.object({
  name: z.string().min(2, "Name is required"),
  type: z.string().min(2, "Type is required"),
  pricePerKm: z.number().min(1, "Price per km must be positive"),
});
type VehicleForm = z.infer<typeof vehicleSchema>;

export default function VehiclesPage({ session }: VehiclesPageProps) {
  const { data: clientSession } = useSession();
  const accessToken = session?.accessToken || clientSession?.accessToken;
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState<Vehicle | null>(null);
  const [showDelete, setShowDelete] = useState<Vehicle | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchVehicles() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/me`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        if (!res.ok) throw new Error("Failed to fetch vehicles");
        const data = await res.json();
        setVehicles(data?.data || []);
      } catch (err: any) {
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    if (accessToken) fetchVehicles();
  }, [accessToken]);

  // Create Vehicle
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm<VehicleForm>({
    resolver: zodResolver(vehicleSchema),
    mode: "onChange",
  });

  async function onCreate(data: VehicleForm) {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create vehicle");
      reset();
      setShowCreate(false);
      // Refresh list
      setLoading(true);
      const vehiclesRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const vehiclesData = await vehiclesRes.json();
      setVehicles(vehiclesData?.data || []);
    } catch (err: any) {
      setActionError(err.message || "Unknown error");
    } finally {
      setActionLoading(false);
      setLoading(false);
    }
  }

  // Edit Vehicle
  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    formState: { errors: editErrors, isValid: editValid },
    reset: resetEdit,
    setValue: setEditValue,
  } = useForm<VehicleForm>({
    resolver: zodResolver(vehicleSchema),
    mode: "onChange",
  });

  useEffect(() => {
    if (showEdit) {
      setEditValue("name", showEdit.name);
      setEditValue("type", showEdit.type);
      setEditValue("pricePerKm", showEdit.pricePerKm);
    }
  }, [showEdit, setEditValue]);

  async function onEdit(data: VehicleForm) {
    if (!showEdit) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/${showEdit._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update vehicle");
      resetEdit();
      setShowEdit(null);
      // Refresh list
      setLoading(true);
      const vehiclesRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const vehiclesData = await vehiclesRes.json();
      setVehicles(vehiclesData?.data || []);
    } catch (err: any) {
      setActionError(err.message || "Unknown error");
    } finally {
      setActionLoading(false);
      setLoading(false);
    }
  }

  // Delete Vehicle
  async function onDelete() {
    if (!showDelete) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/${showDelete._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (!res.ok) throw new Error("Failed to delete vehicle");
      setShowDelete(null);
      // Refresh list
      setLoading(true);
      const vehiclesRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const vehiclesData = await vehiclesRes.json();
      setVehicles(vehiclesData?.data || []);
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
        <h1 className="text-2xl font-bold">Vehicles</h1>
        <Button variant="primary" onClick={() => setShowCreate(true)}>
          + Add Vehicle
        </Button>
      </div>
      {/* CREATE VEHICLE MODAL */}
      <Modal open={showCreate} title="Add Vehicle" onConfirm={handleSubmit(onCreate)} onCancel={() => { setShowCreate(false); reset(); }} confirmText="Create" cancelText="Cancel">
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onCreate)}>
          <input {...register("name")} placeholder="Name" aria-label="Name" className="input" disabled={actionLoading} />
          {errors.name && <span className="text-red-600 text-xs">{errors.name.message}</span>}
          <input {...register("type")} placeholder="Type" aria-label="Type" className="input" disabled={actionLoading} />
          {errors.type && <span className="text-red-600 text-xs">{errors.type.message}</span>}
          <input {...register("pricePerKm", { valueAsNumber: true })} type="number" placeholder="Price per km" aria-label="Price per km" className="input" disabled={actionLoading} />
          {errors.pricePerKm && <span className="text-red-600 text-xs">{errors.pricePerKm.message}</span>}
          {actionError && <ErrorBanner message={actionError} />}
          <Button type="submit" variant="primary" disabled={!isValid || actionLoading}>
            {actionLoading ? "Creating..." : "Create"}
          </Button>
        </form>
      </Modal>
      {/* EDIT VEHICLE MODAL */}
      <Modal open={!!showEdit} title="Edit Vehicle" onConfirm={handleEditSubmit(onEdit)} onCancel={() => { setShowEdit(null); resetEdit(); }} confirmText="Save" cancelText="Cancel">
        <form className="flex flex-col gap-4" onSubmit={handleEditSubmit(onEdit)}>
          <input {...registerEdit("name")} placeholder="Name" aria-label="Name" className="input" disabled={actionLoading} />
          {editErrors.name && <span className="text-red-600 text-xs">{editErrors.name.message}</span>}
          <input {...registerEdit("type")} placeholder="Type" aria-label="Type" className="input" disabled={actionLoading} />
          {editErrors.type && <span className="text-red-600 text-xs">{editErrors.type.message}</span>}
          <input {...registerEdit("pricePerKm", { valueAsNumber: true })} type="number" placeholder="Price per km" aria-label="Price per km" className="input" disabled={actionLoading} />
          {editErrors.pricePerKm && <span className="text-red-600 text-xs">{editErrors.pricePerKm.message}</span>}
          {actionError && <ErrorBanner message={actionError} />}
          <Button type="submit" variant="primary" disabled={!editValid || actionLoading}>
            {actionLoading ? "Saving..." : "Save"}
          </Button>
        </form>
      </Modal>
      {/* DELETE VEHICLE MODAL */}
      <Modal open={!!showDelete} title="Delete Vehicle" description="Are you sure you want to delete this vehicle? This action cannot be undone." onConfirm={onDelete} onCancel={() => setShowDelete(null)} confirmText="Delete" cancelText="Cancel">
        <div className="flex flex-col gap-4">
          <div className="font-semibold">{showDelete?.name}</div>
          {actionError && <ErrorBanner message={actionError} />}
          <Button variant="destructive" onClick={onDelete} disabled={actionLoading}>
            {actionLoading ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </Modal>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} height="180px" />
          ))}
        </div>
      ) : error ? (
        <ErrorBanner message={error} />
      ) : vehicles.length === 0 ? (
        <EmptyState title="No vehicles found" description="Add your first vehicle to get started." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {vehicles.map((vehicle) => (
            <Card key={vehicle._id} className="flex flex-col gap-2">
              <div className="font-semibold text-lg">{vehicle.name}</div>
              <div className="text-sm text-zinc-600">Type: {vehicle.type}</div>
              <div className="text-sm text-zinc-600">Price/km: ₹{vehicle.pricePerKm}</div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" onClick={() => setShowEdit(vehicle)}>Edit</Button>
                <Button variant="destructive" onClick={() => setShowDelete(vehicle)}>Delete</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
