import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import FormField, { inputClass } from '../../components/FormField';
import { getMyProfile, updateMyProfile } from '../../api/profileApi';
import { useToast } from '../../hooks/useToast';

export default function ProfileForm() {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    getMyProfile()
      .then(({ data }) => {
        const p = data.data;
        reset({ firstName: p.firstName, lastName: p.lastName, phone: p.phone || '' });
      })
      .catch(() => toast.error('Failed to load profile.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = async (values) => {
    try {
      await updateMyProfile(values);
      toast.success('Profile updated successfully.');
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (backendErrors) {
        Object.entries(backendErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      } else {
        toast.error(err.response?.data?.message || 'Failed to update profile.');
      }
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold text-gray-800">Profile Details</h2>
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

        <FormField label="Phone" htmlFor="phone" error={errors.phone?.message}>
          <input id="phone" className={inputClass} {...register('phone')} />
        </FormField>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
