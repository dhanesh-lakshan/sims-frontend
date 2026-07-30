import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';
import { createCategory, updateCategory } from '../../api/categoryApi';
import { useToast } from '../../hooks/useToast';

export default function CategoryFormModal({ open, category, onClose, onSaved }) {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!category;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (open) {
      reset({
        name: category?.name || '',
        description: category?.description || '',
      });
    }
  }, [open, category, reset]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (isEdit) {
        await updateCategory(category.id, values);
        toast.success('Category updated successfully.');
      } else {
        await createCategory(values);
        toast.success('Category created successfully.');
      }
      onSaved();
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (backendErrors) {
        Object.entries(backendErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      } else {
        toast.error(err.response?.data?.message || 'Failed to save category.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit Category' : 'New Category'}
      onClose={onClose}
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
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Name" htmlFor="name" error={errors.name?.message}>
          <input
            id="name"
            className={inputClass}
            {...register('name', { required: 'Name is required' })}
          />
        </FormField>

        <FormField label="Description" htmlFor="description" error={errors.description?.message}>
          <textarea
            id="description"
            rows={3}
            className={inputClass}
            {...register('description')}
          />
        </FormField>
      </form>
    </Modal>
  );
}
