import { useEffect, useState } from 'react';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { getSale } from '../../api/saleApi';
import { useToast } from '../../hooks/useToast';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { SALE_STATUS } from '../../utils/constants';

export default function SaleDetailModal({ open, saleId, canManage, onClose, onCancelSale }) {
  const toast = useToast();
  const [sale, setSale] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open || !saleId) return;
    setLoading(true);
    getSale(saleId)
      .then(({ data }) => setSale(data.data))
      .catch(() => toast.error('Failed to load sale.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, saleId]);

  const items = sale?.items || [];
  const total = items.reduce(
    (sum, it) => sum + (it.quantity || 0) * (it.sellingPrice ?? it.unitPrice ?? 0),
    0
  );
  const isCompleted = sale?.status === SALE_STATUS.COMPLETED;

  return (
    <Modal
      open={open}
      title={sale ? `Sale Invoice #${sale.id}` : 'Sale Invoice'}
      onClose={onClose}
      size="lg"
      footer={
        isCompleted &&
        canManage && (
          <button
            onClick={() => onCancelSale(sale)}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-red-700"
          >
            Cancel Sale
          </button>
        )
      }
    >
      {loading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-8 animate-pulse rounded bg-gray-100" />
          ))}
        </div>
      ) : sale ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-400">Customer</p>
              <p className="font-medium text-gray-800">{sale.customerName}</p>
            </div>
            <div>
              <p className="text-gray-400">Phone</p>
              <p className="font-medium text-gray-800">{sale.customerPhone || '-'}</p>
            </div>
            <div>
              <p className="text-gray-400">Payment Method</p>
              <p className="font-medium text-gray-800">{sale.paymentMethod}</p>
            </div>
            <div>
              <p className="text-gray-400">Status</p>
              <StatusBadge status={sale.status} />
            </div>
            <div>
              <p className="text-gray-400">Date</p>
              <p className="font-medium text-gray-800">{formatDateTime(sale.createdAt)}</p>
            </div>
            <div>
              <p className="text-gray-400">Total</p>
              <p className="font-medium text-gray-800">
                {formatCurrency(sale.totalAmount ?? total)}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Product</th>
                  <th className="px-3 py-2 font-medium">Qty</th>
                  <th className="px-3 py-2 font-medium">Price</th>
                  <th className="px-3 py-2 font-medium">Line Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, idx) => {
                  const price = it.sellingPrice ?? it.unitPrice ?? 0;
                  return (
                    <tr key={idx} className="border-t border-gray-100">
                      <td className="px-3 py-2 text-gray-700">{it.productName}</td>
                      <td className="px-3 py-2 text-gray-700">{it.quantity}</td>
                      <td className="px-3 py-2 text-gray-700">{formatCurrency(price)}</td>
                      <td className="px-3 py-2 font-medium text-gray-800">
                        {formatCurrency(price * it.quantity)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-gray-400">Sale not found.</p>
      )}
    </Modal>
  );
}
