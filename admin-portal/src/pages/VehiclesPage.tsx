import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';

interface Vehicle {
  _id: string;
  name: string;
  type: string;
  pricePerKm: number;
  isAvailable: boolean;
  ownerId: { name?: string; email: string };
}

const ITEMS_PER_PAGE = 10;

export default function VehiclesPage() {
  const { accessToken } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [editForm, setEditForm] = useState({ name: '', type: '', pricePerKm: 0 });

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/vehicles`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!res.ok) throw new Error('Failed to fetch vehicles');

      const data = await res.json();
      setVehicles(data.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const paginatedVehicles = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return vehicles.slice(start, start + ITEMS_PER_PAGE);
  }, [vehicles, currentPage]);

  const totalPages = Math.ceil(vehicles.length / ITEMS_PER_PAGE);

  const handleEditClick = useCallback((vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setEditForm({
      name: vehicle.name,
      type: vehicle.type,
      pricePerKm: vehicle.pricePerKm,
    });
    setActionError(null);
  }, []);

  const handleEditSubmit = useCallback(async () => {
    if (!editingVehicle) return;

    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/admin/vehicles/${editingVehicle._id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(editForm),
        }
      );

      if (!res.ok) throw new Error('Failed to update vehicle');

      await fetchVehicles();
      setEditingVehicle(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to update vehicle');
    } finally {
      setActionLoading(false);
    }
  }, [editingVehicle, editForm, accessToken, fetchVehicles]);

  const handleDelete = useCallback(async () => {
    if (!deletingVehicle) return;

    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/admin/vehicles/${deletingVehicle._id}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!res.ok) throw new Error('Failed to delete vehicle');

      await fetchVehicles();
      setDeletingVehicle(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to delete vehicle');
    } finally {
      setActionLoading(false);
    }
  }, [deletingVehicle, accessToken, fetchVehicles]);

  const columns = useMemo(
    () => [
      { key: 'name', label: 'Name' },
      { key: 'type', label: 'Type' },
      {
        key: 'pricePerKm',
        label: 'Price/km',
        render: (value: number) => `₹${value}`,
      },
      {
        key: 'isAvailable',
        label: 'Status',
        render: (value: boolean) => (
          <Badge variant={value ? 'success' : 'error'}>
            {value ? 'Available' : 'Unavailable'}
          </Badge>
        ),
      },
      {
        key: 'ownerId',
        label: 'Owner',
        render: (owner: any) => owner?.name || owner?.email || 'Unknown',
      },
      {
        key: 'actions',
        label: 'Actions',
        render: (_: any, vehicle: Vehicle) => (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => handleEditClick(vehicle)}
              className="px-2 py-1 text-xs"
            >
              Edit
            </Button>
            <Button
              variant="destructive"
              onClick={() => setDeletingVehicle(vehicle)}
              className="px-2 py-1 text-xs"
            >
              Delete
            </Button>
          </div>
        ),
      },
    ],
    [handleEditClick]
  );

  return (
    <div>
      <h1 className="text-3xl font-bold text-zinc-900 mb-8">Vehicle Management</h1>

      {error && <ErrorBanner message={error} className="mb-6" />}

      <Card>
        {loading ? (
          <Skeleton height="400px" />
        ) : vehicles.length === 0 ? (
          <EmptyState title="No vehicles found" description="No vehicles in the system" icon="🚗" />
        ) : (
          <>
            <Table columns={columns} data={paginatedVehicles} />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </Card>

      {/* Edit Modal */}
      <Modal
        open={!!editingVehicle}
        title="Edit Vehicle"
        onCancel={() => {
          setEditingVehicle(null);
          setActionError(null);
        }}
        onConfirm={handleEditSubmit}
        confirmText={actionLoading ? 'Saving...' : 'Save'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Name</label>
            <input
              type="text"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="input"
              disabled={actionLoading}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Type</label>
            <input
              type="text"
              value={editForm.type}
              onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
              className="input"
              disabled={actionLoading}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Price per km</label>
            <input
              type="number"
              value={editForm.pricePerKm}
              onChange={(e) =>
                setEditForm({ ...editForm, pricePerKm: Number(e.target.value) })
              }
              className="input"
              disabled={actionLoading}
            />
          </div>
          {actionError && <ErrorBanner message={actionError} />}
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={!!deletingVehicle}
        title="Delete Vehicle"
        description={`Are you sure you want to delete "${deletingVehicle?.name}"? This action cannot be undone.`}
        onCancel={() => {
          setDeletingVehicle(null);
          setActionError(null);
        }}
        onConfirm={handleDelete}
        confirmText={actionLoading ? 'Deleting...' : 'Delete'}
      >
        {actionError && <ErrorBanner message={actionError} />}
      </Modal>
    </div>
  );
}
