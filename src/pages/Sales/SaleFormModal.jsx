import { useEffect, useMemo } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';
import { createSale } from '../../api/saleApi';
import { useToast } from '../../hooks/useToast';
import { formatCurrency } from '../../utils/formatters';
import { PAYMENT_METHODS } from '../../utils/constants';

const EMPTY_ITEM = { productId: '', quantity: 1 };
const EMPTY_VALUES = {
  customerName: '',
  customerPhone: '',
  paymentMethod: PAYMENT_METHODS.CASH,
  items: [EMPTY_ITEM],
};

export default function SaleFormModal({ open, products, onClose, onSaved }) {
  const toast = useToast();

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY_VALUES });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const items = watch('items');

  const productMap = useMemo(
    () => Object.fromEntries(products.map((p) => [String(p.id), p])),
    [products]
  );

  useEffect(() => {
    if (open) reset(EMPTY_VALUES);
  }, [open, reset]);

  const estimatedTotal = (items || []).reduce((sum, it) => {
    const product = productMap[String(it.productId)];
    const price = product?.sellingPrice || 0;
    return sum + price * (Number(it.quantity) || 0);
  }, 0);

  const onSubmit = async (values) => {
    const payload = {
      customerName: values.customerName,
      customerPhone: values.customerPhone,
      paymentMethod: values.paymentMethod,
      items: values.items.map((it) => ({
        productId: Number(it.productId),
        quantity: Number(it.quantity),
      })),
    };

    try {
      await createSale(payload);
      toast.success('Sale recorded successfully.');
      onSaved();
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (backendErrors) {
        Object.entries(backendErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      } else {
        toast.error(err.response?.data?.message || 'Failed to record sale.');
      }
    }
  };

  return (
    <Modal
      open={open}
      title="New Sale"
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
            {isSubmitting ? 'Saving...' : 'Complete Sale'}
          </button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField label="Customer Name" htmlFor="customerName" error={errors.customerName?.message}>
            <input
              id="customerName"
              className={inputClass}
              {...register('customerName', { required: 'Customer name is required' })}
            />
          </FormField>

          <FormField label="Customer Phone" htmlFor="customerPhone" error={errors.customerPhone?.message}>
            <input id="customerPhone" className={inputClass} {...register('customerPhone')} />
          </FormField>

          <FormField label="Payment Method" htmlFor="paymentMethod" error={errors.paymentMethod?.message}>
            <select
              id="paymentMethod"
              className={inputClass}
              {...register('paymentMethod', { required: 'Required' })}
            >
              {Object.values(PAYMENT_METHODS).map((m) => (
                <option key={m} value={m}>
                  {m.replace('_', ' ')}
                </option>
              ))}
            </select>
          </FormField>
        </div>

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
              const product = productMap[String(items?.[idx]?.productId)];
              const qty = Number(items?.[idx]?.quantity) || 0;
              const lineTotal = (product?.sellingPrice || 0) * qty;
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
                          {p.sku} — {p.productName} ({formatCurrency(p.sellingPrice)})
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
                  <div className="flex w-28 items-center justify-end pt-2 text-sm font-medium text-gray-600">
                    {formatCurrency(lineTotal)}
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

        <div className="flex items-center justify-between border-t border-gray-200 pt-3">
          <p className="text-xs text-gray-400">
            Final price is confirmed by the server at checkout.
          </p>
          <p className="text-base font-semibold text-gray-900">
            Estimated Total: {formatCurrency(estimatedTotal)}
          </p>
        </div>
      </form>
    </Modal>
  );
}
