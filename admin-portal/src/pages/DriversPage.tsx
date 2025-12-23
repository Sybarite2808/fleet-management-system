import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';

interface Driver {
  _id: string;
  name?: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

const ITEMS_PER_PAGE = 10;

export default function DriversPage() {
  const { accessToken } = useAuth();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  
  const [deletingDriver, setDeletingDriver] = useState<Driver | null>(null);
  const [blockingDriver, setBlockingDriver] = useState<Driver | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchDrivers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/drivers`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!res.ok) throw new Error('Failed to fetch drivers');

      const data = await res.json();
      setDrivers(data.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load drivers');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  const paginatedDrivers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return drivers.slice(start, start + ITEMS_PER_PAGE);
  }, [drivers, currentPage]);

  const totalPages = Math.ceil(drivers.length / ITEMS_PER_PAGE);

  const handleDelete = useCallback(async () => {
    if (!deletingDriver) return;

    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/admin/drivers/${deletingDriver._id}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!res.ok) throw new Error('Failed to delete driver');

      await fetchDrivers();
      setDeletingDriver(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to delete driver');
    } finally {
      setActionLoading(false);
    }
  }, [deletingDriver, accessToken, fetchDrivers]);

  const handleToggleStatus = useCallback(async () => {
    if (!blockingDriver) return;

    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/admin/users/${blockingDriver._id}/toggle-status`,
        {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!res.ok) throw new Error('Failed to update driver status');

      await fetchDrivers();
      setBlockingDriver(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to update driver status');
    } finally {
      setActionLoading(false);
    }
  }, [blockingDriver, accessToken, fetchDrivers]);

  const columns = useMemo(
    () => [
      {
        key: 'name',
        label: 'Name',
        render: (name: string) => name || 'N/A',
      },
      { key: 'email', label: 'Email' },
      {
        key: 'isActive',
        label: 'Status',
        render: (isActive: boolean) => (
          <Badge variant={isActive ? 'success' : 'error'}>
            {isActive ? 'Active' : 'Blocked'}
          </Badge>
        ),
      },
      {
        key: 'createdAt',
        label: 'Joined',
        render: (date: string) => new Date(date).toLocaleDateString(),
      },
      {
        key: 'actions',
        label: 'Actions',
        render: (_: any, driver: Driver) => (
          <div className="flex gap-2">
            <Button
              variant={driver.isActive ? 'secondary' : 'primary'}
              onClick={() => setBlockingDriver(driver)}
              className="px-2 py-1 text-xs"
            >
              {driver.isActive ? 'Block' : 'Unblock'}
            </Button>
            <Button
              variant="destructive"
              onClick={() => setDeletingDriver(driver)}
              className="px-2 py-1 text-xs"
            >
              Delete
            </Button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div>
      <h1 className="text-3xl font-bold text-zinc-900 mb-8">Driver Management</h1>

      {error && <ErrorBanner message={error} className="mb-6" />}

      <Card>
        {loading ? (
          <Skeleton height="400px" />
        ) : drivers.length === 0 ? (
          <EmptyState title="No drivers found" description="No drivers in the system" icon="👨‍✈️" />
        ) : (
          <>
            <Table columns={columns} data={paginatedDrivers} />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </Card>

      {/* Delete Modal */}
      <Modal
        open={!!deletingDriver}
        title="Delete Driver"
        description={`Are you sure you want to delete driver "${
          deletingDriver?.name || deletingDriver?.email
        }"? This action cannot be undone.`}
        onCancel={() => {
          setDeletingDriver(null);
          setActionError(null);
        }}
        onConfirm={handleDelete}
        confirmText={actionLoading ? 'Deleting...' : 'Delete'}
      >
        {actionError && <ErrorBanner message={actionError} />}
      </Modal>

      {/* Block/Unblock Modal */}
      <Modal
        open={!!blockingDriver}
        title={blockingDriver?.isActive ? 'Block Driver' : 'Unblock Driver'}
        description={`Are you sure you want to ${
          blockingDriver?.isActive ? 'block' : 'unblock'
        } driver "${blockingDriver?.name || blockingDriver?.email}"?`}
        onCancel={() => {
          setBlockingDriver(null);
          setActionError(null);
        }}
        onConfirm={handleToggleStatus}
        confirmText={
          actionLoading
            ? blockingDriver?.isActive
              ? 'Blocking...'
              : 'Unblocking...'
            : blockingDriver?.isActive
            ? 'Block'
            : 'Unblock'
        }
      >
        {actionError && <ErrorBanner message={actionError} />}
      </Modal>
    </div>
  );
}
