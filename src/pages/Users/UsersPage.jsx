import { useEffect, useState } from 'react';
import { Plus, Pencil, Search, Ban, CheckCircle } from 'lucide-react';
import Table from '../../components/Table';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import UserFormModal from './UserFormModal';
import { getUsers, disableUser, enableUser, updateUserRole } from '../../api/userApi';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { usePagination } from '../../hooks/usePagination';
import { ROLES, ROLE_ID_MAP } from '../../utils/constants';

export default function UsersPage() {
  const toast = useToast();

  const [keyword, setKeyword] = useState('');
  const debouncedKeyword = useDebounce(keyword, 400);
  const [roleFilter, setRoleFilter] = useState('');
  const { page, size, setPage } = usePagination(10);

  const [users, setUsers] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [disableTarget, setDisableTarget] = useState(null);
  const [disabling, setDisabling] = useState(false);

  useEffect(() => {
    setPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword, roleFilter]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await getUsers({ keyword: debouncedKeyword, role: roleFilter, page, size });
      const result = data.data || {};
      setUsers(result.content || []);
      setTotalPages(result.totalPages ?? 0);
      setTotalElements(result.totalElements ?? (result.content || []).length);
    } catch {
      toast.error('Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword, roleFilter, page]);

  const handleCreate = () => {
    setEditingUser(null);
    setFormOpen(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormOpen(true);
  };

  const handleSaved = () => {
    setFormOpen(false);
    loadUsers();
  };

  const handleEnable = async (user) => {
    try {
      await enableUser(user.id);
      toast.success(`${user.firstName} ${user.lastName} enabled.`);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to enable user.');
    }
  };

  const handleDisableConfirm = async () => {
    setDisabling(true);
    try {
      await disableUser(disableTarget.id);
      toast.success(`${disableTarget.firstName} ${disableTarget.lastName} disabled.`);
      setDisableTarget(null);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to disable user.');
    } finally {
      setDisabling(false);
    }
  };

  const handleRoleChange = async (user, newRole) => {
    if (newRole === user.role) return;
    try {
      await updateUserRole(user.id, ROLE_ID_MAP[newRole]);
      toast.success(`Role updated to ${newRole}.`);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role.');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (r) => `${r.firstName} ${r.lastName}`,
    },
    { key: 'email', header: 'Email' },
    { key: 'phone', header: 'Phone', render: (r) => r.phone || '-' },
    {
      key: 'role',
      header: 'Role',
      render: (r) => (
        <select
          value={r.role}
          onChange={(e) => handleRoleChange(r, e.target.value)}
          className="rounded-md border border-gray-300 px-2 py-1 text-xs focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
        >
          {Object.values(ROLES).map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
            r.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
          }`}
        >
          {r.enabled ? 'Active' : 'Disabled'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex justify-end gap-2">
          <button
            onClick={() => handleEdit(row)}
            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-primary-600"
            title="Edit"
          >
            <Pencil size={16} />
          </button>
          {row.enabled ? (
            <button
              onClick={() => setDisableTarget(row)}
              className="rounded-md p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600"
              title="Disable"
            >
              <Ban size={16} />
            </button>
          ) : (
            <button
              onClick={() => handleEnable(row)}
              className="rounded-md p-1.5 text-gray-500 hover:bg-green-50 hover:text-green-600"
              title="Enable"
            >
              <CheckCircle size={16} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Users</h1>
          <p className="text-sm text-gray-500">Manage system users and their access.</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700"
        >
          <Plus size={16} />
          New User
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 sm:w-48"
        >
          <option value="">All roles</option>
          {Object.values(ROLES).map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <Table columns={columns} data={users} loading={loading} emptyMessage="No users found." />
        <Pagination page={page} totalPages={totalPages} totalElements={totalElements} onPageChange={setPage} />
      </div>

      <UserFormModal
        open={formOpen}
        user={editingUser}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={!!disableTarget}
        title="Disable user"
        message={`Disable ${disableTarget?.firstName} ${disableTarget?.lastName}? They will no longer be able to log in.`}
        confirmLabel="Disable"
        loading={disabling}
        onConfirm={handleDisableConfirm}
        onCancel={() => setDisableTarget(null)}
      />
    </div>
  );
}
