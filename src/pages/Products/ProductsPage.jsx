import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Package } from 'lucide-react';
import Table from '../../components/Table';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import ProductFormModal from './ProductFormModal';
import { searchProducts, deleteProduct } from '../../api/productApi';
import { getCategories } from '../../api/categoryApi';
import { getSuppliers } from '../../api/supplierApi';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { usePagination } from '../../hooks/usePagination';
import { ROLES } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import { resolveProductImageUrl } from '../../utils/image';

export default function ProductsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user?.role === ROLES.ADMIN;

  const [keyword, setKeyword] = useState('');
  const debouncedKeyword = useDebounce(keyword, 400);
  const [categoryFilter, setCategoryFilter] = useState('');
  const { page, size, setPage } = usePagination(10);

  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.name])),
    [categories]
  );
  const supplierMap = useMemo(
    () => Object.fromEntries(suppliers.map((s) => [s.id, s.companyName])),
    [suppliers]
  );

  useEffect(() => {
    getCategories()
      .then(({ data }) => setCategories(data.data || []))
      .catch(() => toast.error('Failed to load categories.'));
    getSuppliers()
      .then(({ data }) => setSuppliers(data.data || []))
      .catch(() => toast.error('Failed to load suppliers.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword, categoryFilter]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data } = await searchProducts({
        keyword: debouncedKeyword,
        categoryId: categoryFilter,
        page,
        size,
      });
      const result = data.data || {};
      setProducts(result.content || []);
      setTotalPages(result.totalPages ?? 0);
      setTotalElements(result.totalElements ?? (result.content || []).length);
    } catch {
      toast.error('Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword, categoryFilter, page]);

  const handleCreate = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const handleSaved = () => {
    setFormOpen(false);
    loadProducts();
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      toast.success('Product deleted.');
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'image',
      header: '',
      render: (row) => {
        const src = resolveProductImageUrl(row.imageUrl);
        return (
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
            {src ? (
              <img src={src} alt="" className="h-full w-full object-cover" />
            ) : (
              <Package size={16} className="text-gray-300" />
            )}
          </div>
        );
      },
    },
    { key: 'sku', header: 'SKU' },
    { key: 'productName', header: 'Product' },
    {
      key: 'category',
      header: 'Category',
      render: (r) => r.categoryName || categoryMap[r.categoryId] || '-',
    },
    {
      key: 'supplier',
      header: 'Supplier',
      render: (r) => r.supplierName || supplierMap[r.supplierId] || '-',
    },
    { key: 'costPrice', header: 'Cost', render: (r) => formatCurrency(r.costPrice) },
    { key: 'sellingPrice', header: 'Price', render: (r) => formatCurrency(r.sellingPrice) },
    {
      key: 'stock',
      header: 'Stock',
      render: (r) => {
        const stock = r.stockQuantity ?? r.currentStock ?? 0;
        const low = stock <= r.minimumStock;
        return (
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
              low ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
            }`}
          >
            {stock} / min {r.minimumStock}
          </span>
        );
      },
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
          <h1 className="text-xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500">Manage your product catalog.</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700"
        >
          <Plus size={16} />
          New Product
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search by SKU or product name..."
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 sm:w-56"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <Table
          columns={columns}
          data={products}
          loading={loading}
          emptyMessage="No products found."
        />
        <Pagination
          page={page}
          totalPages={totalPages}
          totalElements={totalElements}
          onPageChange={setPage}
        />
      </div>

      <ProductFormModal
        open={formOpen}
        product={editingProduct}
        categories={categories}
        suppliers={suppliers}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete product"
        message={`Are you sure you want to delete "${deleteTarget?.productName}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
