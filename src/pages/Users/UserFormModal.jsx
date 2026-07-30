import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';
import { createUser, updateUser } from '../../api/userApi';
import { useToast } from '../../hooks/useToast';
import { ROLES, ROLE_ID_MAP } from '../../utils/constants';

const EMPTY_VALUES = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phone: '',
  role: ROLES.STAFF,
};

export default function UserFormModal({ open, user, onClose, onSaved }) {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!user;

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
        user
          ? {
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              phone: user.phone || '',
            }
          : EMPTY_VALUES
      );
    }
  }, [open, user, reset]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (isEdit) {
        await updateUser(user.id, {
          firstName: values.firstName,
          lastName: values.lastName,
          phone: values.phone,
        });
        toast.success('User updated successfully.');
      } else {
        await createUser({
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          password: values.password,
          phone: values.phone,
          roleId: ROLE_ID_MAP[values.role],
        });
        toast.success('User created successfully.');
      }
      onSaved();
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (backendErrors) {
        Object.entries(backendErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      } else {
        toast.error(err.response?.data?.message || 'Failed to save user.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit User' : 'New User'}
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
        <FormField label="First Name" htmlFor="firstName" error={errors.firstName?.message}>
          <input
            id="firstName"
            className={inputClass}
            {...register('firstName', { required: 'First name is required' })}
          />
        </FormField>

        <FormField label="Last Name" htmlFor="lastName" error={errors.lastName?.message}>
          <input
            id="lastName"
            className={inputClass}
            {...register('lastName', { required: 'Last name is required' })}
          />
        </FormField>

        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <input
            id="email"
            type="email"
            disabled={isEdit}
            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400`}
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
            })}
          />
        </FormField>

        <FormField label="Phone" htmlFor="phone" error={errors.phone?.message}>
          <input id="phone" className={inputClass} {...register('phone')} />
        </FormField>

        {!isEdit && (
          <>
            <FormField label="Password" htmlFor="password" error={errors.password?.message}>
              <input
                id="password"
                type="password"
                className={inputClass}
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'At least 8 characters' },
                })}
              />
            </FormField>

            <FormField label="Role" htmlFor="role" error={errors.role?.message}>
              <select id="role" className={inputClass} {...register('role', { required: true })}>
                {Object.values(ROLES).map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </FormField>
          </>
        )}
      </form>
    </Modal>
  );
}
