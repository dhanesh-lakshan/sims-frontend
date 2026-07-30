import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, BarChart3 } from 'lucide-react';
import Table from '../../components/Table';
import ConfirmDialog from '../../components/ConfirmDialog';
import SupplierFormModal from './SupplierFormModal';
import { getSuppliers, deleteSupplier } from '../../api/supplierApi';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLES } from '../../utils/constants';

export default function SuppliersPage() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user?.role === ROLES.ADMIN;
  const canViewReport = user?.role === ROLES.ADMIN || user?.role === ROLES.MANAGER;

  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSuppliers = async () => {
    setLoading(true);
    try {
      const { data } = await getSuppliers();
      setSuppliers(data.data || []);
    } catch {
      toast.error('Failed to load suppliers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = () => {
    setEditingSupplier(null);
    setFormOpen(true);
  };

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier);
    setFormOpen(true);
  };

  const handleSaved = () => {
    setFormOpen(false);
    loadSuppliers();
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await deleteSupplier(deleteTarget.id);
      toast.success('Supplier deleted.');
      setDeleteTarget(null);
      loadSuppliers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete supplier.');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: 'companyName', header: 'Company' },
    { key: 'contactPerson', header: 'Contact' },
    { key: 'email', header: 'Email' },
    { key: 'phone', header: 'Phone' },
    {
      key: 'location',
      header: 'Location',
      render: (r) => [r.city, r.country].filter(Boolean).join(', ') || '-',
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
          {isAdmin && (
            <button
              onClick={() => setDeleteTarget(row)}
              className="rounded-md p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600"
              title="Delete"
            >
              <Trash2 size={16} />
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
          <h1 className="text-xl font-bold text-gray-900">Suppliers</h1>
          <p className="text-sm text-gray-500">Manage your suppliers.</p>
        </div>
        <div className="flex items-center gap-2">
          {canViewReport && (
            <Link
              to="/reports"
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <BarChart3 size={16} />
              Supplier Report
            </Link>
          )}
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700"
          >
            <Plus size={16} />
            New Supplier
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <Table
          columns={columns}
          data={suppliers}
          loading={loading}
          emptyMessage="No suppliers yet. Create your first one."
        />
      </div>

      <SupplierFormModal
        open={formOpen}
        supplier={editingSupplier}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete supplier"
        message={`Are you sure you want to delete "${deleteTarget?.companyName}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
