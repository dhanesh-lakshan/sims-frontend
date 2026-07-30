import ProfileForm from './ProfileForm';
import ChangePasswordForm from './ChangePasswordForm';

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Profile</h1>
        <p className="text-sm text-gray-500">Manage your personal details and password.</p>
      </div>

      <ProfileForm />
      <ChangePasswordForm />
    </div>
  );
}
