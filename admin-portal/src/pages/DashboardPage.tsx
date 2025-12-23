import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorBanner } from '../components/ui/ErrorBanner';

interface Analytics {
  totalVehicles: number;
  totalDrivers: number;
  totalTrips: number;
  totalRevenue: number;
  adminEarnings: number;
  cancelledTrips: number;
}

export default function DashboardPage() {
  const { accessToken } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAnalytics() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/analytics`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (!res.ok) throw new Error('Failed to fetch analytics');

        const data = await res.json();
        setAnalytics(data.data);
      } catch (err: any) {
        setError(err.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    }

    if (accessToken) fetchAnalytics();
  }, [accessToken]);

  return (
    <div>
      <h1 className="text-3xl font-bold text-zinc-900 mb-8">Dashboard</h1>

      {error && <ErrorBanner message={error} className="mb-6" />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {loading ? (
          <>
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} height="120px" />
            ))}
          </>
        ) : analytics ? (
          <>
            <Card>
              <div className="text-sm font-medium text-zinc-600 mb-2">Total Revenue Generated</div>
              <div className="text-3xl font-bold text-zinc-900">
                ₹{analytics.totalRevenue.toLocaleString()}
              </div>
              <div className="text-xs text-zinc-500 mt-2">From all completed trips</div>
            </Card>
            <Card>
              <div className="text-sm font-medium text-zinc-600 mb-2">Admin Earnings (20%)</div>
              <div className="text-3xl font-bold text-green-600">
                ₹{analytics.adminEarnings.toLocaleString()}
              </div>
              <div className="text-xs text-zinc-500 mt-2">Your share from trips</div>
            </Card>
            <Card>
              <div className="text-sm font-medium text-zinc-600 mb-2">Total Trips</div>
              <div className="text-3xl font-bold text-blue-600">{analytics.totalTrips}</div>
              <div className="text-xs text-zinc-500 mt-2">All time trips</div>
            </Card>
          </>
        ) : null}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <>
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} height="120px" />
            ))}
          </>
        ) : analytics ? (
          <>
            <Card>
              <div className="text-sm font-medium text-zinc-600 mb-2">Total Vehicles</div>
              <div className="text-3xl font-bold text-zinc-900">{analytics.totalVehicles}</div>
            </Card>
            <Card>
              <div className="text-sm font-medium text-zinc-600 mb-2">Total Drivers</div>
              <div className="text-3xl font-bold text-zinc-900">{analytics.totalDrivers}</div>
            </Card>
            <Card>
              <div className="text-sm font-medium text-zinc-600 mb-2">Cancelled Trips</div>
              <div className="text-3xl font-bold text-red-600">{analytics.cancelledTrips}</div>
            </Card>
          </>
        ) : null}
      </div>
    </div>
  );
}
