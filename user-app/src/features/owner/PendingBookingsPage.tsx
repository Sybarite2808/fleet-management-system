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

interface Booking {
  _id: string;
  customerId: {
    _id: string;
    name: string;
    email: string;
  };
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

interface Driver {
  _id: string;
  name: string;
  email: string;
}

interface PendingBookingsPageProps {
  session: any;
}

export default function PendingBookingsPage({ session }: PendingBookingsPageProps) {
  const { data: clientSession } = useSession();
  const accessToken = session?.accessToken || clientSession?.accessToken;
  
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedDriver, setSelectedDriver] = useState<string>("");
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  // Fetch pending bookings
  useEffect(() => {
    async function fetchBookings() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings/pending`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        if (!res.ok) throw new Error("Failed to fetch pending bookings");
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

  // Fetch available drivers
  useEffect(() => {
    async function fetchDrivers() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/drivers`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (res.ok) {
          const data = await res.json();
          setDrivers(data?.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch drivers", err);
      }
    }
    if (accessToken) fetchDrivers();
  }, [accessToken]);

  async function handleConfirmBooking() {
    if (!selectedBooking || !selectedDriver) return;

    setConfirmLoading(true);
    setConfirmError(null);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/${selectedBooking._id}/confirm`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ driverId: selectedDriver }),
        }
      );
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to confirm booking");
      }

      // Refresh bookings
      const bookingsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings/pending`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const bookingsData = await bookingsRes.json();
      setBookings(bookingsData?.data || []);

      // Close modal
      setSelectedBooking(null);
      setSelectedDriver("");
    } catch (err: any) {
      setConfirmError(err.message || "Unknown error");
    } finally {
      setConfirmLoading(false);
    }
  }

  function openAssignModal(booking: Booking) {
    setSelectedBooking(booking);
    setSelectedDriver("");
    setConfirmError(null);
  }

  function closeModal() {
    setSelectedBooking(null);
    setSelectedDriver("");
    setConfirmError(null);
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Pending Booking Requests</h1>
        <Badge variant="warning">{bookings.length} Pending</Badge>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} height="280px" />
          ))}
        </div>
      ) : error ? (
        <ErrorBanner message={error} />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No pending bookings"
          description="All booking requests have been processed."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {bookings.map((booking) => (
            <Card key={booking._id} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-lg">
                  {booking.vehicleId?.name || "Vehicle"}
                </div>
                <Badge variant="warning">Pending</Badge>
              </div>
              
              <div className="text-sm text-zinc-600">
                <div className="font-medium">Customer:</div>
                {booking.customerId?.name || booking.customerId?.email || "Unknown"}
              </div>
              
              <div className="text-sm text-zinc-600">
                <div className="font-medium">Vehicle:</div>
                {booking.vehicleId?.type || "-"}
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
                Requested: {new Date(booking.createdAt).toLocaleString()}
              </div>
              
              <Button
                variant="primary"
                onClick={() => openAssignModal(booking)}
                className="mt-2"
              >
                Assign Driver
              </Button>
            </Card>
          ))}
        </div>
      )}

      {/* Assign Driver Modal */}
      <Modal
        open={!!selectedBooking}
        title="Assign Driver to Booking"
        onConfirm={handleConfirmBooking}
        onCancel={closeModal}
        confirmText={confirmLoading ? "Assigning..." : "Confirm Booking"}
        cancelText="Cancel"
      >
        {selectedBooking && (
          <div className="flex flex-col gap-4">
            <div className="bg-zinc-50 p-3 rounded">
              <div className="text-sm font-medium mb-2">Booking Details:</div>
              <div className="text-sm text-zinc-600">
                Customer: {selectedBooking.customerId?.name || selectedBooking.customerId?.email}
              </div>
              <div className="text-sm text-zinc-600">
                Vehicle: {selectedBooking.vehicleId?.name}
              </div>
              <div className="text-sm text-zinc-600">
                Route: {selectedBooking.pickupLocation} → {selectedBooking.dropLocation}
              </div>
              <div className="text-sm text-zinc-600">
                Distance: {selectedBooking.estimatedDistanceKm} km
              </div>
              <div className="text-sm font-semibold text-zinc-700">
                Fare: ₹{selectedBooking.estimatedFare}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Select Driver:</label>
              <select
                value={selectedDriver}
                onChange={(e) => setSelectedDriver(e.target.value)}
                className="input w-full"
                disabled={confirmLoading}
              >
                <option value="">Choose a driver...</option>
                {drivers.map((driver) => (
                  <option key={driver._id} value={driver._id}>
                    {driver.name || driver.email}
                  </option>
                ))}
              </select>
            </div>

            {confirmError && <ErrorBanner message={confirmError} />}
          </div>
        )}
      </Modal>
    </div>
  );
}
