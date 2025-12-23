"use client";
import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface Vehicle {
  _id: string;
  name: string;
  type: string;
  pricePerKm: number;
  isAvailable: boolean;
}

interface BookTripPageProps {
  session: any;
}

const bookingSchema = z.object({
  vehicleId: z.string().min(1, "Vehicle is required"),
  pickupLocation: z.string().min(3, "Pickup location is required"),
  dropLocation: z.string().min(3, "Drop location is required"),
  estimatedDistanceKm: z.number().min(1, "Distance must be at least 1 km"),
});
type BookingForm = z.infer<typeof bookingSchema>;

export default function BookTripPage({ session }: BookTripPageProps) {
  const { data: clientSession } = useSession();
  const accessToken = session?.accessToken || clientSession?.accessToken;
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchVehicles() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`http://localhost:5000/api/vehicles`, {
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

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    setValue,
    watch,
  } = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
    mode: "onChange",
  });

  const vehicleId = watch("vehicleId");

  useEffect(() => {
    if (vehicleId) {
      const vehicle = vehicles.find((v) => v._id === vehicleId);
      setSelectedVehicle(vehicle || null);
    } else {
      setSelectedVehicle(null);
    }
  }, [vehicleId, vehicles]);

  async function onSubmit(data: BookingForm) {
    setBookingLoading(true);
    setBookingError(null);
    try {
      const res = await fetch(`http://localhost:5000/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to create booking");
      }
      router.push("/dashboard/customer/trips");
    } catch (err: any) {
      setBookingError(err.message || "Unknown error");
    } finally {
      setBookingLoading(false);
    }
  }

  const estimatedDistance = watch("estimatedDistanceKm");
  const estimatedFare = selectedVehicle && estimatedDistance 
    ? selectedVehicle.pricePerKm * estimatedDistance 
    : 0;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Book a Trip</h1>

      {/* Available Vehicles Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Available Vehicles</h2>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} height="120px" />
            ))}
          </div>
        ) : error ? (
          <ErrorBanner message={error} />
        ) : vehicles.length === 0 ? (
          <EmptyState title="No vehicles available" description="Please check back later." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {vehicles.filter(v => v.isAvailable).map((vehicle) => (
              <Card
                key={vehicle._id}
                className={`cursor-pointer transition-all ${
                  selectedVehicle?._id === vehicle._id
                    ? "ring-2 ring-blue-500 bg-blue-50"
                    : "hover:shadow-md"
                }`}
                onClick={() => setValue("vehicleId", vehicle._id)}
              >
                <div className="font-semibold text-lg">{vehicle.name}</div>
                <div className="text-sm text-zinc-600">Type: {vehicle.type}</div>
                <div className="text-sm font-semibold text-zinc-700">
                  ₹{vehicle.pricePerKm}/km
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Booking Form */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Trip Details</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <input type="hidden" {...register("vehicleId")} />
          {errors.vehicleId && (
            <ErrorBanner message={errors.vehicleId.message || "Please select a vehicle"} />
          )}

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="pickupLocation">
              Pickup Location
            </label>
            <input
              id="pickupLocation"
              type="text"
              {...register("pickupLocation")}
              className="input w-full"
              placeholder="Enter pickup location"
              disabled={bookingLoading}
            />
            {errors.pickupLocation && (
              <span className="text-xs text-red-600">{errors.pickupLocation.message}</span>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="dropLocation">
              Drop Location
            </label>
            <input
              id="dropLocation"
              type="text"
              {...register("dropLocation")}
              className="input w-full"
              placeholder="Enter drop location"
              disabled={bookingLoading}
            />
            {errors.dropLocation && (
              <span className="text-xs text-red-600">{errors.dropLocation.message}</span>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="estimatedDistanceKm">
              Estimated Distance (km)
            </label>
            <input
              id="estimatedDistanceKm"
              type="number"
              step="0.1"
              {...register("estimatedDistanceKm", { valueAsNumber: true })}
              className="input w-full"
              placeholder="Enter distance in km"
              disabled={bookingLoading}
            />
            {errors.estimatedDistanceKm && (
              <span className="text-xs text-red-600">{errors.estimatedDistanceKm.message}</span>
            )}
          </div>

          {estimatedFare > 0 && (
            <div className="bg-zinc-100 p-4 rounded">
              <div className="text-sm text-zinc-600">Estimated Fare</div>
              <div className="text-2xl font-bold text-zinc-900">₹{estimatedFare.toFixed(2)}</div>
            </div>
          )}

          {bookingError && <ErrorBanner message={bookingError} />}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={!isValid || bookingLoading}
          >
            {bookingLoading ? "Booking..." : "Book Trip"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
