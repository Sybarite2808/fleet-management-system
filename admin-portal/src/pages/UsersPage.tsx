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

interface User {
  _id: string;
  name?: string;
  email: string;
  role: 'ADMIN' | 'OWNER' | 'DRIVER' | 'CUSTOMER';
  isActive: boolean;
  createdAt: string;
}

const ITEMS_PER_PAGE = 10;

export default function UsersPage() {
  const { accessToken } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterRole, setFilterRole] = useState<string>('ALL');
  
  const [togglingUser, setTogglingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!res.ok) throw new Error('Failed to fetch users');

      const data = await res.json();
      setUsers(data.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    if (filterRole === 'ALL') return users;
    return users.filter(user => user.role === filterRole);
  }, [users, filterRole]);

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredUsers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredUsers, currentPage]);

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);

  const handleToggleStatus = useCallback(async () => {
    if (!togglingUser) return;

    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/admin/users/${togglingUser._id}/toggle-status`,
        {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!res.ok) throw new Error('Failed to toggle user status');

      await fetchUsers();
      setTogglingUser(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to toggle user status');
    } finally {
      setActionLoading(false);
    }
  }, [togglingUser, accessToken, fetchUsers]);

  const handleDelete = useCallback(async () => {
    if (!deletingUser) return;

    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/admin/users/${deletingUser._id}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!res.ok) throw new Error('Failed to delete user');

      await fetchUsers();
      setDeletingUser(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to delete user');
    } finally {
      setActionLoading(false);
    }
  }, [deletingUser, accessToken, fetchUsers]);

  const roleColors: Record<string, 'default' | 'success' | 'warning' | 'info'> = {
    ADMIN: 'info',
    OWNER: 'success',
    DRIVER: 'warning',
    CUSTOMER: 'default',
  };

  const columns = useMemo(
    () => [
      {
        key: 'name',
        label: 'Name',
        render: (name: string) => name || 'N/A',
      },
      { key: 'email', label: 'Email' },
      {
        key: 'role',
        label: 'Role',
        render: (role: string) => (
          <Badge variant={roleColors[role] || 'default'}>{role}</Badge>
        ),
      },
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
        render: (_: any, user: User) => (
          <div className="flex gap-2">
            <Button
              variant={user.isActive ? 'destructive' : 'primary'}
              onClick={() => setTogglingUser(user)}
              className="px-2 py-1 text-xs"
              disabled={user.role === 'ADMIN'}
            >
              {user.isActive ? 'Block' : 'Unblock'}
            </Button>
            <Button
              variant="destructive"
              onClick={() => setDeletingUser(user)}
              className="px-2 py-1 text-xs"
              disabled={user.role === 'ADMIN'}
            >
              Delete
            </Button>
          </div>
        ),
      },
    ],
    [roleColors]
  );

  return (
    <div>
      <h1 className="text-3xl font-bold text-zinc-900 mb-8">User Management</h1>

      {error && <ErrorBanner message={error} className="mb-6" />}

      <div className="mb-4 flex gap-2">
        {['ALL', 'CUSTOMER', 'OWNER', 'DRIVER', 'ADMIN'].map((role) => (
          <Button
            key={role}
            variant={filterRole === role ? 'primary' : 'outline'}
            onClick={() => {
              setFilterRole(role);
              setCurrentPage(1);
            }}
            className="px-3 py-1 text-sm"
          >
            {role}
            {role === 'ALL'
              ? ` (${users.length})`
              : ` (${users.filter((u) => u.role === role).length})`}
          </Button>
        ))}
      </div>

      <Card>
        {loading ? (
          <Skeleton height="400px" />
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            title="No users found"
            description={`No ${filterRole === 'ALL' ? '' : filterRole} users in the system`}
            icon="👥"
          />
        ) : (
          <>
            <Table columns={columns} data={paginatedUsers} />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </Card>

      {/* Toggle Status Modal */}
      <Modal
        open={!!togglingUser}
        title={`${togglingUser?.isActive ? 'Block' : 'Unblock'} User`}
        description={`Are you sure you want to ${
          togglingUser?.isActive ? 'block' : 'unblock'
        } "${togglingUser?.name || togglingUser?.email}"?`}
        onCancel={() => {
          setTogglingUser(null);
          setActionError(null);
        }}
        onConfirm={handleToggleStatus}
        confirmText={actionLoading ? 'Processing...' : togglingUser?.isActive ? 'Block' : 'Unblock'}
      >
        {actionError && <ErrorBanner message={actionError} />}
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={!!deletingUser}
        title="Delete User"
        description={`Are you sure you want to delete "${
          deletingUser?.name || deletingUser?.email
        }"? This action cannot be undone.`}
        onCancel={() => {
          setDeletingUser(null);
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
