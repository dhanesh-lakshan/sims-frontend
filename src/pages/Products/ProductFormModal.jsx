import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ImagePlus, Loader2 } from 'lucide-react';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';
import {
  createProduct,
  updateProduct,
  uploadProductImage,
} from '../../api/productApi';
import { useToast } from '../../hooks/useToast';
import { resolveProductImageUrl } from '../../utils/image';

const EMPTY_VALUES = {
  sku: '',
  productName: '',
  description: '',
  categoryId: '',
  supplierId: '',
  costPrice: '',
  sellingPrice: '',
  minimumStock: '',
};

export default function ProductFormModal({
  open,
  product,
  categories,
  suppliers,
  onClose,
  onSaved,
}) {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const isEdit = !!product;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (open) {
      reset(
        product
          ? {
              sku: product.sku,
              productName: product.productName,
              description: product.description || '',
              categoryId: product.categoryId ?? '',
              supplierId: product.supplierId ?? '',
              costPrice: product.costPrice,
              sellingPrice: product.sellingPrice,
              minimumStock: product.minimumStock,
            }
          : EMPTY_VALUES
      );
      setPendingFile(null);
      setPreviewUrl(resolveProductImageUrl(product?.imageUrl));
    }
  }, [open, product, reset]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreviewUrl(URL.createObjectURL(file));

    if (isEdit) {
      setUploadingImage(true);
      try {
        const { data } = await uploadProductImage(product.id, file);
        setPreviewUrl(resolveProductImageUrl(data.data) || previewUrl);
        toast.success('Image uploaded.');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to upload image.');
      } finally {
        setUploadingImage(false);
      }
    } else {
      setPendingFile(file);
    }
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    const payload = {
      ...values,
      categoryId: Number(values.categoryId),
      supplierId: Number(values.supplierId),
      costPrice: Number(values.costPrice),
      sellingPrice: Number(values.sellingPrice),
      minimumStock: Number(values.minimumStock),
    };

    try {
      let productId = product?.id;
      if (isEdit) {
        await updateProduct(product.id, payload);
        toast.success('Product updated successfully.');
      } else {
        const { data } = await createProduct(payload);
        productId = data.data?.id;
        toast.success('Product created successfully.');
      }

      if (!isEdit && pendingFile && productId) {
        try {
          await uploadProductImage(productId, pendingFile);
        } catch {
          toast.error('Product saved, but image upload failed.');
        }
      }

      onSaved();
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (backendErrors) {
        Object.entries(backendErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      } else {
        toast.error(err.response?.data?.message || 'Failed to save product.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit Product' : 'New Product'}
      onClose={onClose}
      size="xl"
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
        <div className="flex items-center gap-4">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50">
            {previewUrl ? (
              <img src={previewUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <ImagePlus size={22} className="text-gray-300" />
            )}
            {uploadingImage && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <Loader2 size={18} className="animate-spin text-white" />
              </div>
            )}
          </div>
          <div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              {isEdit ? 'Change image' : 'Choose image'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <p className="mt-1 text-xs text-gray-400">
              {isEdit
                ? 'Uploads immediately.'
                : 'Uploaded after the product is created.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="SKU" htmlFor="sku" error={errors.sku?.message}>
            <input
              id="sku"
              className={inputClass}
              {...register('sku', { required: 'SKU is required' })}
            />
          </FormField>

          <FormField label="Product Name" htmlFor="productName" error={errors.productName?.message}>
            <input
              id="productName"
              className={inputClass}
              {...register('productName', { required: 'Product name is required' })}
            />
          </FormField>

          <FormField label="Category" htmlFor="categoryId" error={errors.categoryId?.message}>
            <select
              id="categoryId"
              className={inputClass}
              {...register('categoryId', { required: 'Category is required' })}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>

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

          <FormField label="Cost Price" htmlFor="costPrice" error={errors.costPrice?.message}>
            <input
              id="costPrice"
              type="number"
              step="0.01"
              className={inputClass}
              {...register('costPrice', {
                required: 'Cost price is required',
                min: { value: 0.01, message: 'Must be greater than 0' },
              })}
            />
          </FormField>

          <FormField label="Selling Price" htmlFor="sellingPrice" error={errors.sellingPrice?.message}>
            <input
              id="sellingPrice"
              type="number"
              step="0.01"
              className={inputClass}
              {...register('sellingPrice', {
                required: 'Selling price is required',
                min: { value: 0.01, message: 'Must be greater than 0' },
              })}
            />
          </FormField>

          <FormField label="Minimum Stock" htmlFor="minimumStock" error={errors.minimumStock?.message}>
            <input
              id="minimumStock"
              type="number"
              className={inputClass}
              {...register('minimumStock', {
                required: 'Minimum stock is required',
                min: { value: 0, message: 'Must be 0 or greater' },
              })}
            />
          </FormField>
        </div>

        <FormField label="Description" htmlFor="description" error={errors.description?.message}>
          <textarea id="description" rows={3} className={inputClass} {...register('description')} />
        </FormField>
      </form>
    </Modal>
  );
}
