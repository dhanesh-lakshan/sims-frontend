import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';
import { createSupplier, updateSupplier } from '../../api/supplierApi';
import { useToast } from '../../hooks/useToast';

const EMPTY_VALUES = {
  companyName: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: '',
};

export default function SupplierFormModal({ open, supplier, onClose, onSaved }) {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!supplier;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (open) {
      reset(supplier ? { ...EMPTY_VALUES, ...supplier } : EMPTY_VALUES);
    }
  }, [open, supplier, reset]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (isEdit) {
        await updateSupplier(supplier.id, values);
        toast.success('Supplier updated successfully.');
      } else {
        await createSupplier(values);
        toast.success('Supplier created successfully.');
      }
      onSaved();
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (backendErrors) {
        Object.entries(backendErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      } else {
        toast.error(err.response?.data?.message || 'Failed to save supplier.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit Supplier' : 'New Supplier'}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit(onSubmit)}
            disabled={submitting}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </>
      }
    >
      <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Company Name" htmlFor="companyName" error={errors.companyName?.message}>
          <input
            id="companyName"
            className={inputClass}
            {...register('companyName', { required: 'Company name is required' })}
          />
        </FormField>

        <FormField label="Contact Person" htmlFor="contactPerson" error={errors.contactPerson?.message}>
          <input
            id="contactPerson"
            className={inputClass}
            {...register('contactPerson', { required: 'Contact person is required' })}
          />
        </FormField>

        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <input
            id="email"
            type="email"
            className={inputClass}
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
            })}
          />
        </FormField>

        <FormField label="Phone" htmlFor="phone" error={errors.phone?.message}>
          <input
            id="phone"
            className={inputClass}
            {...register('phone', { required: 'Phone is required' })}
          />
        </FormField>

        <FormField label="City" htmlFor="city" error={errors.city?.message}>
          <input id="city" className={inputClass} {...register('city')} />
        </FormField>

        <FormField label="Country" htmlFor="country" error={errors.country?.message}>
          <input id="country" className={inputClass} {...register('country')} />
        </FormField>

        <div className="sm:col-span-2">
          <FormField label="Address" htmlFor="address" error={errors.address?.message}>
            <textarea id="address" rows={2} className={inputClass} {...register('address')} />
          </FormField>
        </div>
      </form>
    </Modal>
  );
}
