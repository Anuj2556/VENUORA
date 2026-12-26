import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AccessRestrictedPage from '../pages/AccessRestrictedPage.jsx';

export default function ProtectedRoute({
  children,
  requireAdmin = false,
  requireAttendee = false,
}) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted">
        Loading your session...
      </div>
    );
  }

  if (!isAuthenticated) {
    const isAdminPath = location.pathname.startsWith('/admin');
    return (
      <AccessRestrictedPage
        code={401}
        title="Direct Access Blocked"
        message={
          isAdminPath
            ? 'Direct URL access to admin pages is blocked. Sign in with an administrator account first.'
            : 'Direct URL access to this page is blocked. Please sign in to continue.'
        }
        showLogin
        loginTo={isAdminPath ? '/admin/login' : '/login'}
        loginLabel={isAdminPath ? 'Admin Login' : 'Attendee Login'}
      />
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <AccessRestrictedPage
        code={403}
        title="Administrator Access Required"
        message="You are signed in as an attendee and cannot access administrator routes directly."
        secondaryTo="/"
        secondaryLabel="Discover Events"
      />
    );
  }

  if (requireAttendee && isAdmin) {
    return (
      <AccessRestrictedPage
        code={403}
        title="Attendee Page Restricted"
        message="Administrator accounts cannot access attendee booking or dashboard pages."
        secondaryTo="/admin"
        secondaryLabel="Go to Admin Dashboard"
      />
    );
  }

  return children;
}

export function GuestOnlyRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted">
        Loading your session...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/'} replace />;
  }

  return children;
}
