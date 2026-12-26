import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function SiteFooter() {
  const { isAuthenticated, isAdmin } = useAuth();

  const footerLinkClass = ({ isActive }) =>
    `transition ${
      isActive ? 'font-semibold text-primary' : 'text-muted hover:text-foreground'
    }`;

  return (
    <footer className="mt-16 border-t border-border bg-card/60">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <Link to="/" className="font-display text-lg font-bold text-foreground">
            Venuora<span className="text-primary">.</span>
          </Link>
          <p className="mt-1 text-xs text-muted">
            Curated live events across India with transactional seat reservations.
          </p>
        </div>

        <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-6 text-sm">
          <NavLink to="/" end className={footerLinkClass}>
            Discover Events
          </NavLink>

          {!isAuthenticated && (
            <>
              <NavLink to="/login" className={footerLinkClass}>
                Attendee Login
              </NavLink>
              <NavLink to="/admin/login" className={footerLinkClass}>
                Admin Login
              </NavLink>
            </>
          )}

          {isAuthenticated && !isAdmin && (
            <>
              <NavLink to="/my-bookings" className={footerLinkClass}>
                My Bookings
              </NavLink>
              <NavLink to="/dashboard" className={footerLinkClass}>
                Dashboard
              </NavLink>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <NavLink to="/admin" className={footerLinkClass}>
              Admin Dashboard
            </NavLink>
          )}
        </nav>
      </div>
    </footer>
  );
}
