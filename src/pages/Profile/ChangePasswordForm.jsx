import { useForm } from 'react-hook-form';
import FormField, { inputClass } from '../../components/FormField';
import { changePassword } from '../../api/authApi';
import { useToast } from '../../hooks/useToast';

export default function ChangePasswordForm() {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  const newPassword = watch('newPassword');

  const onSubmit = async (values) => {
    try {
      await changePassword(values.oldPassword, values.newPassword);
      toast.success('Password changed successfully.');
      reset();
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (backendErrors) {
        Object.entries(backendErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      } else {
        toast.error(err.response?.data?.message || 'Failed to change password.');
      }
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold text-gray-800">Change Password</h2>
      <form className="grid grid-cols-1 gap-4 sm:grid-cols-3" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Current Password" htmlFor="oldPassword" error={errors.oldPassword?.message}>
          <input
            id="oldPassword"
            type="password"
            className={inputClass}
            {...register('oldPassword', { required: 'Current password is required' })}
          />
        </FormField>

        <FormField label="New Password" htmlFor="newPassword" error={errors.newPassword?.message}>
          <input
            id="newPassword"
            type="password"
            className={inputClass}
            {...register('newPassword', {
              required: 'New password is required',
              minLength: { value: 8, message: 'At least 8 characters' },
            })}
          />
        </FormField>

        <FormField label="Confirm New Password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <input
            id="confirmPassword"
            type="password"
            className={inputClass}
            {...register('confirmPassword', {
              required: 'Please confirm your new password',
              validate: (value) => value === newPassword || 'Passwords do not match',
            })}
          />
        </FormField>

        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Updating...' : 'Change Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
