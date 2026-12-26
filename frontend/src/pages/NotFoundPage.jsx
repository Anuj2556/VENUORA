import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Compass, Home, SearchX } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function NotFoundPage() {
  const location = useLocation();
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-2xl items-center px-4 py-12">
      <section className="w-full rounded-3xl border border-border bg-card p-8 text-center shadow-brand sm:p-10">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <SearchX className="h-7 w-7" aria-hidden="true" />
        </div>

        <span className="inline-block rounded-full bg-secondary px-3 py-1 font-mono text-xs font-semibold tracking-wider text-primary">
          ERROR 404
        </span>

        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Page Not Found
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm text-muted">
          The address{' '}
          <code className="rounded-lg bg-secondary px-2 py-0.5 font-mono text-xs text-foreground">
            {location.pathname}
          </code>{' '}
          does not match any page on Venuora or cannot be accessed directly.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Discover Events
          </Link>

          {isAuthenticated && isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-secondary px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-card"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Admin Dashboard
            </Link>
          )}

          {isAuthenticated && !isAdmin && (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-secondary px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-card"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Attendee Dashboard
            </Link>
          )}

          {!isAuthenticated && (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-secondary px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-card"
            >
              Sign In
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
