import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, initializing, user } = useAuth();

  if (initializing) {
    return (
      <div className="flex h-screen items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-2 text-gray-600">
        <h1 className="text-2xl font-semibold text-gray-800">Access denied</h1>
        <p>You don't have permission to view this page.</p>
      </div>
    );
  }

  return <Outlet />;
}
