import { useEffect, useState } from 'react';
import { Plus, Eye } from 'lucide-react';
import Table from '../../components/Table';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import StatusBadge from '../../components/StatusBadge';
import PurchaseFormModal from './PurchaseFormModal';
import PurchaseDetailModal from './PurchaseDetailModal';
import { searchPurchases, receivePurchase } from '../../api/purchaseApi';
import { getSuppliers } from '../../api/supplierApi';
import { getProducts } from '../../api/productApi';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { usePagination } from '../../hooks/usePagination';
import { PURCHASE_STATUS, ROLES } from '../../utils/constants';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function PurchasesPage() {
  const { user } = useAuth();
  const toast = useToast();
  const canManage = user?.role === ROLES.ADMIN || user?.role === ROLES.MANAGER;

  const [status, setStatus] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const { page, size, setPage } = usePagination(10);

  const [purchases, setPurchases] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [receiveTarget, setReceiveTarget] = useState(null);
  const [receiving, setReceiving] = useState(false);

  useEffect(() => {
    getSuppliers()
      .then(({ data }) => setSuppliers(data.data || []))
      .catch(() => toast.error('Failed to load suppliers.'));
    getProducts()
      .then(({ data }) => setProducts(data.data || []))
      .catch(() => toast.error('Failed to load products.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, fromDate, toDate]);

  const loadPurchases = async () => {
    setLoading(true);
    try {
      const { data } = await searchPurchases({ status, fromDate, toDate, page, size });
      const result = data.data || {};
      setPurchases(result.content || []);
      setTotalPages(result.totalPages ?? 0);
      setTotalElements(result.totalElements ?? (result.content || []).length);
    } catch {
      toast.error('Failed to load purchase orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPurchases();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, fromDate, toDate, page]);

  const handleCreate = () => {
    setEditingPurchase(null);
    setFormOpen(true);
  };

  const handleEditFromDetail = (purchase) => {
    setDetailId(null);
    setEditingPurchase(purchase);
    setFormOpen(true);
  };

  const handleSaved = () => {
    setFormOpen(false);
    loadPurchases();
  };

  const handleReceiveConfirm = async () => {
    setReceiving(true);
    try {
      await receivePurchase(receiveTarget.id);
      toast.success('Purchase order marked as received. Stock updated.');
      setReceiveTarget(null);
      setDetailId(null);
      loadPurchases();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to receive purchase order.');
    } finally {
      setReceiving(false);
    }
  };

  const columns = [
    { key: 'id', header: 'Order #', render: (r) => `#${r.id}` },
    { key: 'supplierName', header: 'Supplier' },
    { key: 'createdAt', header: 'Date', render: (r) => formatDateTime(r.createdAt) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'total',
      header: 'Total',
      render: (r) => formatCurrency(r.totalAmount ?? r.total),
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <button
          onClick={() => setDetailId(row.id)}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-sm text-primary-600 hover:bg-primary-50"
        >
          <Eye size={14} />
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Purchases</h1>
          <p className="text-sm text-gray-500">Manage purchase orders from your suppliers.</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700"
        >
          <Plus size={16} />
          New Purchase Order
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
        >
          <option value="">All statuses</option>
          {Object.values(PURCHASE_STATUS).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <Table
          columns={columns}
          data={purchases}
          loading={loading}
          emptyMessage="No purchase orders found."
        />
        <Pagination page={page} totalPages={totalPages} totalElements={totalElements} onPageChange={setPage} />
      </div>

      <PurchaseFormModal
        open={formOpen}
        purchase={editingPurchase}
        suppliers={suppliers}
        products={products}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />

      <PurchaseDetailModal
        open={!!detailId}
        purchaseId={detailId}
        canManage={canManage}
        onClose={() => setDetailId(null)}
        onEdit={handleEditFromDetail}
        onReceive={setReceiveTarget}
      />

      <ConfirmDialog
        open={!!receiveTarget}
        title="Receive purchase order"
        message={`Mark purchase order #${receiveTarget?.id} as received? This will increase stock for all items.`}
        confirmLabel="Mark as Received"
        danger={false}
        loading={receiving}
        onConfirm={handleReceiveConfirm}
        onCancel={() => setReceiveTarget(null)}
      />
    </div>
  );
}
