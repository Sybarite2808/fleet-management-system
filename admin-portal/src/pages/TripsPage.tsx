import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';

interface Trip {
  _id: string;
  vehicleId: { name: string };
  driverId: { name?: string; email: string };
  bookingId?: {
    customerId: { name?: string; email: string };
    pickupLocation: string;
    dropLocation: string;
  };
  status: 'ASSIGNED' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';
  totalFare?: number;
  createdAt: string;
}

const ITEMS_PER_PAGE = 10;

const statusMap: Record<string, { variant: 'default' | 'success' | 'warning' | 'error' }> = {
  ASSIGNED: { variant: 'default' },
  ONGOING: { variant: 'warning' },
  COMPLETED: { variant: 'success' },
  CANCELLED: { variant: 'error' },
};

export default function TripsPage() {
  const { accessToken } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchTrips = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/trips`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!res.ok) throw new Error('Failed to fetch trips');

      const data = await res.json();
      setTrips(data.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load trips');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const paginatedTrips = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return trips.slice(start, start + ITEMS_PER_PAGE);
  }, [trips, currentPage]);

  const totalPages = Math.ceil(trips.length / ITEMS_PER_PAGE);

  const columns = useMemo(
    () => [
      {
        key: 'vehicleId',
        label: 'Vehicle',
        render: (vehicle: any) => vehicle?.name || 'N/A',
      },
      {
        key: 'driverId',
        label: 'Driver',
        render: (driver: any) => driver?.name || driver?.email || 'N/A',
      },
      {
        key: 'bookingId',
        label: 'Customer',
        render: (booking: any) =>
          booking?.customerId?.name || booking?.customerId?.email || 'N/A',
      },
      {
        key: 'bookingId',
        label: 'Route',
        render: (booking: any) =>
          booking?.pickupLocation && booking?.dropLocation
            ? `${booking.pickupLocation} → ${booking.dropLocation}`
            : 'N/A',
      },
      {
        key: 'status',
        label: 'Status',
        render: (status: string) => (
          <Badge variant={statusMap[status]?.variant || 'default'}>{status}</Badge>
        ),
      },
      {
        key: 'totalFare',
        label: 'Fare',
        render: (fare: number) => (fare ? `₹${fare.toLocaleString()}` : 'N/A'),
      },
      {
        key: 'createdAt',
        label: 'Date',
        render: (date: string) => new Date(date).toLocaleDateString(),
      },
    ],
    []
  );

  return (
    <div>
      <h1 className="text-3xl font-bold text-zinc-900 mb-8">Trip Management</h1>

      {error && <ErrorBanner message={error} className="mb-6" />}

      <Card>
        {loading ? (
          <Skeleton height="400px" />
        ) : trips.length === 0 ? (
          <EmptyState title="No trips found" description="No trips in the system" icon="🚕" />
        ) : (
          <>
            <Table columns={columns} data={paginatedTrips} />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </Card>
    </div>
  );
}
