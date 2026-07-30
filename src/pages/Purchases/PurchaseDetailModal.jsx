import { useEffect, useState } from 'react';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { getPurchase } from '../../api/purchaseApi';
import { useToast } from '../../hooks/useToast';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { PURCHASE_STATUS } from '../../utils/constants';

export default function PurchaseDetailModal({
  open,
  purchaseId,
  canManage,
  onClose,
  onEdit,
  onReceive,
}) {
  const toast = useToast();
  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open || !purchaseId) return;
    setLoading(true);
    getPurchase(purchaseId)
      .then(({ data }) => setPurchase(data.data))
      .catch(() => toast.error('Failed to load purchase order.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, purchaseId]);

  const items = purchase?.items || [];
  const total = items.reduce((sum, it) => sum + (it.quantity || 0) * (it.unitCost || 0), 0);
  const isPending = purchase?.status === PURCHASE_STATUS.PENDING;

  return (
    <Modal
      open={open}
      title={purchase ? `Purchase Order #${purchase.id}` : 'Purchase Order'}
      onClose={onClose}
      size="lg"
      footer={
        isPending && (
          <>
            <button
              onClick={() => onEdit(purchase)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Edit
            </button>
            {canManage && (
              <button
                onClick={() => onReceive(purchase)}
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700"
              >
                Mark as Received
              </button>
            )}
          </>
        )
      }
    >
      {loading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-8 animate-pulse rounded bg-gray-100" />
          ))}
        </div>
      ) : purchase ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-400">Supplier</p>
              <p className="font-medium text-gray-800">{purchase.supplierName}</p>
            </div>
            <div>
              <p className="text-gray-400">Status</p>
              <StatusBadge status={purchase.status} />
            </div>
            <div>
              <p className="text-gray-400">Order date</p>
              <p className="font-medium text-gray-800">{formatDateTime(purchase.createdAt)}</p>
            </div>
            <div>
              <p className="text-gray-400">Total</p>
              <p className="font-medium text-gray-800">{formatCurrency(total)}</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Product</th>
                  <th className="px-3 py-2 font-medium">Qty</th>
                  <th className="px-3 py-2 font-medium">Unit Cost</th>
                  <th className="px-3 py-2 font-medium">Line Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, idx) => (
                  <tr key={idx} className="border-t border-gray-100">
                    <td className="px-3 py-2 text-gray-700">{it.productName}</td>
                    <td className="px-3 py-2 text-gray-700">{it.quantity}</td>
                    <td className="px-3 py-2 text-gray-700">{formatCurrency(it.unitCost)}</td>
                    <td className="px-3 py-2 font-medium text-gray-800">
                      {formatCurrency(it.quantity * it.unitCost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-gray-400">Purchase order not found.</p>
      )}
    </Modal>
  );
}
