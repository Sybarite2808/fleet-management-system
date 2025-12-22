"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, Edit, Trash2, Plus } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

export default function OwnerVehiclesPage() {
  const { data: session, status } = useSession();

  const [name, setName] = useState("");
  const [pricePerKm, setPricePerKm] = useState("");
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPricePerKm, setEditPricePerKm] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // 🔹 FETCH OWNER VEHICLES
  const fetchVehicles = useCallback(async () => {
    if (!(session as any)?.accessToken) return;

    try {
      setError("");

      const res = await fetch(`${API_URL}/vehicles/me`, {
        headers: {
          Authorization: `Bearer ${(session as any).accessToken}`,
        },
        cache: "no-store", // 🔥 VERY IMPORTANT
      });

      if (!res.ok) throw new Error("Failed to fetch vehicles");

      const json = await res.json();
      setVehicles(Array.isArray(json.data) ? json.data : []);
    } catch (err) {
      setError("Failed to load vehicles");
      setVehicles([]);
    }
  }, [session]);

  // 🔹 CREATE VEHICLE
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !pricePerKm) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await fetch(`${API_URL}/vehicles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(session as any).accessToken}`,
        },
        body: JSON.stringify({
          name,
          type: "CAR",
          pricePerKm: Number(pricePerKm),
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to create vehicle");
      }

      setName("");
      setPricePerKm("");

      // 🔥 REFRESH LIST AFTER CREATE
      await fetchVehicles();
    } catch (err: any) {
      setError(err.message || "Failed to create vehicle");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (v: any) => {
    setEditingId(v._id);
    setEditName(v.name);
    setEditPricePerKm(String(v.pricePerKm));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditPricePerKm("");
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      setActionLoadingId(editingId);
      setError("");
      const res = await fetch(`${API_URL}/vehicles/${editingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(session as any).accessToken}`,
        },
        body: JSON.stringify({
          name: editName,
          pricePerKm: Number(editPricePerKm),
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      cancelEdit();
      await fetchVehicles();
    } catch (e: any) {
      setError(e.message || "Failed to update vehicle");
    } finally {
      setActionLoadingId(null);
    }
  };

  const deleteVehicle = async (id: string) => {
    const ok = window.confirm("Delete this vehicle?");
    if (!ok) return;

    try {
      setActionLoadingId(id);
      setError("");
      const res = await fetch(`${API_URL}/vehicles/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${(session as any).accessToken}`,
        },
      });
      if (!res.ok) throw new Error(await res.text());
      await fetchVehicles();
    } catch (e: any) {
      setError(e.message || "Failed to delete vehicle");
    } finally {
      setActionLoadingId(null);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchVehicles();
    }
  }, [status, fetchVehicles]);

  if (status === "loading") {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Vehicles</h1>
        <p className="text-muted-foreground">Manage your fleet vehicles</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Vehicle</CardTitle>
          <CardDescription>Create a new vehicle for your fleet</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 text-sm text-destructive bg-destructive/10 border border-destructive rounded-md">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Vehicle Name</label>
                <Input
                  placeholder="e.g., Toyota Camry"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Price per KM (₹)</label>
                <Input
                  type="number"
                  placeholder="e.g., 15"
                  value={pricePerKm}
                  onChange={(e) => setPricePerKm(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" disabled={loading}>
              <Plus className="h-4 w-4" />
              {loading ? "Creating..." : "Create Vehicle"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My Vehicles</CardTitle>
          <CardDescription>
            {vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''} in your fleet
          </CardDescription>
        </CardHeader>
        <CardContent>
          {vehicles.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Car className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>No vehicles added yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {vehicles.map((v) => (
                <div key={v._id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                  {editingId === v._id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Name"
                        className="max-w-xs"
                      />
                      <Input
                        type="number"
                        value={editPricePerKm}
                        onChange={(e) => setEditPricePerKm(e.target.value)}
                        placeholder="Price per KM"
                        className="max-w-xs"
                      />
                      <Button onClick={saveEdit} disabled={actionLoadingId === v._id} size="sm">
                        {actionLoadingId === v._id ? "Saving..." : "Save"}
                      </Button>
                      <Button onClick={cancelEdit} variant="outline" size="sm">Cancel</Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Car className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{v.name}</p>
                          <p className="text-sm text-muted-foreground">₹{v.pricePerKm}/km</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button onClick={() => startEdit(v)} variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                          Edit
                        </Button>
                        <Button
                          onClick={() => deleteVehicle(v._id)}
                          variant="destructive"
                          size="sm"
                          disabled={actionLoadingId === v._id}
                        >
                          <Trash2 className="h-4 w-4" />
                          {actionLoadingId === v._id ? "Deleting..." : "Delete"}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
