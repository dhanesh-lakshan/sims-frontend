import { useForm } from 'react-hook-form';
import FormField, { inputClass } from '../../components/FormField';
import { adjustInventory } from '../../api/inventoryApi';
import { useToast } from '../../hooks/useToast';
import { ADJUSTMENT_TYPES } from '../../utils/constants';

const DEFAULT_VALUES = {
  productId: '',
  adjustmentType: ADJUSTMENT_TYPES.ADJUSTMENT,
  direction: 'true',
  quantity: '',
  remarks: '',
};

export default function AdjustmentForm({ products, onAdjusted }) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: DEFAULT_VALUES });

  const onSubmit = async (values) => {
    const payload = {
      productId: Number(values.productId),
      adjustmentType: values.adjustmentType,
      quantity: Number(values.quantity),
      increase: values.direction === 'true',
      remarks: values.remarks,
    };

    try {
      await adjustInventory(payload);
      toast.success('Stock adjustment recorded.');
      reset(DEFAULT_VALUES);
      onAdjusted();
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (backendErrors) {
        Object.entries(backendErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      } else {
        toast.error(err.response?.data?.message || 'Failed to record adjustment.');
      }
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold text-gray-800">Adjust Stock</h2>
      <form
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <FormField label="Product" htmlFor="productId" error={errors.productId?.message}>
          <select
            id="productId"
            className={inputClass}
            {...register('productId', { required: 'Product is required' })}
          >
            <option value="">Select product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.sku} — {p.productName}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Adjustment Type" htmlFor="adjustmentType" error={errors.adjustmentType?.message}>
          <select id="adjustmentType" className={inputClass} {...register('adjustmentType')}>
            {Object.values(ADJUSTMENT_TYPES).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Direction" htmlFor="direction" error={errors.direction?.message}>
          <select id="direction" className={inputClass} {...register('direction')}>
            <option value="true">Increase stock</option>
            <option value="false">Decrease stock</option>
          </select>
        </FormField>

        <FormField label="Quantity" htmlFor="quantity" error={errors.quantity?.message}>
          <input
            id="quantity"
            type="number"
            className={inputClass}
            {...register('quantity', {
              required: 'Quantity is required',
              min: { value: 1, message: 'Must be at least 1' },
            })}
          />
        </FormField>

        <div className="sm:col-span-2 lg:col-span-3">
          <FormField label="Remarks" htmlFor="remarks" error={errors.remarks?.message}>
            <textarea
              id="remarks"
              rows={2}
              className={inputClass}
              {...register('remarks', { required: 'Remarks are required' })}
            />
          </FormField>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Record Adjustment'}
          </button>
        </div>
      </form>
    </div>
  );
}
