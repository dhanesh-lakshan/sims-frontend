import { useEffect, useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import Table from '../../components/Table';
import Pagination from '../../components/Pagination';
import AdjustmentForm from './AdjustmentForm';
import { getInventoryHistory } from '../../api/inventoryApi';
import { getProducts } from '../../api/productApi';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { usePagination } from '../../hooks/usePagination';
import { ROLES } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

export default function InventoryPage() {
  const { user } = useAuth();
  const toast = useToast();
  const canManage = user?.role === ROLES.ADMIN || user?.role === ROLES.MANAGER;

  const [products, setProducts] = useState([]);
  const [productFilter, setProductFilter] = useState('');
  const { page, size, setPage } = usePagination(10);

  const [history, setHistory] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts()
      .then(({ data }) => setProducts(data.data || []))
      .catch(() => toast.error('Failed to load products.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productFilter]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const { data } = await getInventoryHistory({ productId: productFilter, page, size });
      const result = data.data || {};
      setHistory(result.content || []);
      setTotalPages(result.totalPages ?? 0);
      setTotalElements(result.totalElements ?? (result.content || []).length);
    } catch {
      toast.error('Failed to load inventory history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productFilter, page]);

  const columns = [
    { key: 'createdAt', header: 'Date', render: (r) => formatDateTime(r.createdAt) },
    { key: 'productName', header: 'Product' },
    { key: 'adjustmentType', header: 'Type' },
    {
      key: 'quantity',
      header: 'Quantity',
      render: (r) => (
        <span
          className={`flex items-center gap-1 font-medium ${
            r.increase ? 'text-green-600' : 'text-red-600'
          }`}
        >
          {r.increase ? <ArrowUpCircle size={14} /> : <ArrowDownCircle size={14} />}
          {r.increase ? '+' : '-'}
          {r.quantity}
        </span>
      ),
    },
    { key: 'remarks', header: 'Remarks', render: (r) => r.remarks || '-' },
    { key: 'performedBy', header: 'Performed By', render: (r) => r.performedBy || '-' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Inventory</h1>
        <p className="text-sm text-gray-500">Adjust stock levels and review transaction history.</p>
      </div>

      {canManage ? (
        <AdjustmentForm products={products} onAdjusted={loadHistory} />
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-4 text-sm text-gray-500">
          Only Managers and Admins can record stock adjustments.
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-800">Transaction History</h2>
          <select
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 sm:w-64"
          >
            <option value="">All products</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.sku} — {p.productName}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <Table
            columns={columns}
            data={history}
            loading={loading}
            emptyMessage="No inventory transactions found."
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  );
}
