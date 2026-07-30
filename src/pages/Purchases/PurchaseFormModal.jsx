import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';
import { createPurchase, updatePurchase } from '../../api/purchaseApi';
import { useToast } from '../../hooks/useToast';
import { formatCurrency } from '../../utils/formatters';

const EMPTY_ITEM = { productId: '', quantity: 1, unitCost: '' };

export default function PurchaseFormModal({
  open,
  purchase,
  suppliers,
  products,
  onClose,
  onSaved,
}) {
  const toast = useToast();
  const isEdit = !!purchase;

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { supplierId: '', items: [EMPTY_ITEM] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const items = watch('items');

  useEffect(() => {
    if (open) {
      if (purchase) {
        reset({
          supplierId: purchase.supplierId ?? '',
          items: (purchase.items || []).map((it) => ({
            productId: it.productId,
            quantity: it.quantity,
            unitCost: it.unitCost,
          })),
        });
      } else {
        reset({ supplierId: '', items: [EMPTY_ITEM] });
      }
    }
  }, [open, purchase, reset]);

  const total = (items || []).reduce(
    (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unitCost) || 0),
    0
  );

  const onSubmit = async (values) => {
    const payload = {
      supplierId: Number(values.supplierId),
      items: values.items.map((it) => ({
        productId: Number(it.productId),
        quantity: Number(it.quantity),
        unitCost: Number(it.unitCost),
      })),
    };

    try {
      if (isEdit) {
        await updatePurchase(purchase.id, payload);
        toast.success('Purchase updated successfully.');
      } else {
        await createPurchase(payload);
        toast.success('Purchase order created successfully.');
      }
      onSaved();
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (backendErrors) {
        Object.entries(backendErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      } else {
        toast.error(err.response?.data?.message || 'Failed to save purchase order.');
      }
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? `Edit Purchase Order #${purchase.id}` : 'New Purchase Order'}
      onClose={onClose}
      size="xl"
      footer={
        <>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Save'}
          </button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Supplier" htmlFor="supplierId" error={errors.supplierId?.message}>
          <select
            id="supplierId"
            className={inputClass}
            {...register('supplierId', { required: 'Supplier is required' })}
          >
            <option value="">Select supplier</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.companyName}
              </option>
            ))}
          </select>
        </FormField>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-gray-700">Items</p>
            <button
              type="button"
              onClick={() => append(EMPTY_ITEM)}
              className="flex items-center gap-1 rounded-lg border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <Plus size={14} />
              Add item
            </button>
          </div>

          <div className="space-y-2">
            {fields.map((field, idx) => {
              const qty = Number(items?.[idx]?.quantity) || 0;
              const cost = Number(items?.[idx]?.unitCost) || 0;
              return (
                <div key={field.id} className="flex items-start gap-2 rounded-lg border border-gray-200 p-2">
                  <div className="flex-1">
                    <select
                      className={inputClass}
                      {...register(`items.${idx}.productId`, { required: 'Required' })}
                    >
                      <option value="">Select product</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.sku} — {p.productName}
                        </option>
                      ))}
                    </select>
                    {errors.items?.[idx]?.productId && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.items[idx].productId.message}
                      </p>
                    )}
                  </div>
                  <div className="w-24">
                    <input
                      type="number"
                      min="1"
                      placeholder="Qty"
                      className={inputClass}
                      {...register(`items.${idx}.quantity`, {
                        required: true,
                        min: { value: 1, message: 'Min 1' },
                      })}
                    />
                  </div>
                  <div className="w-28">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Unit cost"
                      className={inputClass}
                      {...register(`items.${idx}.unitCost`, {
                        required: true,
                        min: { value: 0.01, message: '> 0' },
                      })}
                    />
                  </div>
                  <div className="flex w-24 items-center justify-end pt-2 text-sm font-medium text-gray-600">
                    {formatCurrency(qty * cost)}
                  </div>
                  <button
                    type="button"
                    onClick={() => fields.length > 1 && remove(idx)}
                    disabled={fields.length <= 1}
                    className="mt-1.5 rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-200 pt-3">
          <p className="text-base font-semibold text-gray-900">
            Total: {formatCurrency(total)}
          </p>
        </div>
      </form>
    </Modal>
  );
}
