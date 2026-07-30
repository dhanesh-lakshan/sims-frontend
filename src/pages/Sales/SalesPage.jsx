import { useEffect, useState } from 'react';
import { Plus, Eye } from 'lucide-react';
import Table from '../../components/Table';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import StatusBadge from '../../components/StatusBadge';
import SaleFormModal from './SaleFormModal';
import SaleDetailModal from './SaleDetailModal';
import { searchSales, cancelSale } from '../../api/saleApi';
import { getProducts } from '../../api/productApi';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { usePagination } from '../../hooks/usePagination';
import { SALE_STATUS, ROLES } from '../../utils/constants';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function SalesPage() {
  const { user } = useAuth();
  const toast = useToast();
  const canManage = user?.role === ROLES.ADMIN || user?.role === ROLES.MANAGER;

  const [status, setStatus] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const { page, size, setPage } = usePagination(10);

  const [sales, setSales] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  const [products, setProducts] = useState([]);

  const [formOpen, setFormOpen] = useState(false);
  const [detailId, setDetailId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    getProducts()
      .then(({ data }) => setProducts(data.data || []))
      .catch(() => toast.error('Failed to load products.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, fromDate, toDate]);

  const loadSales = async () => {
    setLoading(true);
    try {
      const { data } = await searchSales({ status, fromDate, toDate, page, size });
      const result = data.data || {};
      setSales(result.content || []);
      setTotalPages(result.totalPages ?? 0);
      setTotalElements(result.totalElements ?? (result.content || []).length);
    } catch {
      toast.error('Failed to load sales.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSales();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, fromDate, toDate, page]);

  const handleCreate = () => setFormOpen(true);

  const handleSaved = () => {
    setFormOpen(false);
    loadSales();
  };

  const handleCancelConfirm = async () => {
    setCancelling(true);
    try {
      await cancelSale(cancelTarget.id);
      toast.success('Sale cancelled. Stock reversed.');
      setCancelTarget(null);
      setDetailId(null);
      loadSales();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel sale.');
    } finally {
      setCancelling(false);
    }
  };

  const columns = [
    { key: 'id', header: 'Sale #', render: (r) => `#${r.id}` },
    { key: 'customerName', header: 'Customer' },
    { key: 'createdAt', header: 'Date', render: (r) => formatDateTime(r.createdAt) },
    { key: 'paymentMethod', header: 'Payment' },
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
          <h1 className="text-xl font-bold text-gray-900">Sales</h1>
          <p className="text-sm text-gray-500">Record and track customer sales.</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700"
        >
          <Plus size={16} />
          New Sale
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
        >
          <option value="">All statuses</option>
          {Object.values(SALE_STATUS).map((s) => (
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
        <Table columns={columns} data={sales} loading={loading} emptyMessage="No sales found." />
        <Pagination page={page} totalPages={totalPages} totalElements={totalElements} onPageChange={setPage} />
      </div>

      <SaleFormModal
        open={formOpen}
        products={products}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />

      <SaleDetailModal
        open={!!detailId}
        saleId={detailId}
        canManage={canManage}
        onClose={() => setDetailId(null)}
        onCancelSale={setCancelTarget}
      />

      <ConfirmDialog
        open={!!cancelTarget}
        title="Cancel sale"
        message={`Cancel sale #${cancelTarget?.id}? This will reverse the stock deduction.`}
        confirmLabel="Cancel Sale"
        loading={cancelling}
        onConfirm={handleCancelConfirm}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
