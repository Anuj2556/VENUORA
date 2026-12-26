import { Link, useLocation } from 'react-router-dom';
import { Home, LogIn, ShieldAlert } from 'lucide-react';

export default function AccessRestrictedPage({
  code = 403,
  title = 'Direct Access Blocked',
  message = 'You do not have permission to open this page directly.',
  showLogin = false,
  loginTo = '/login',
  loginLabel = 'Sign In',
  secondaryTo = '/',
  secondaryLabel = 'Discover Events',
}) {
  const location = useLocation();

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-2xl items-center px-4 py-12">
      <section className="w-full rounded-3xl border border-border bg-card p-8 text-center shadow-brand sm:p-10">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>

        <span className="inline-block rounded-full bg-rose-500/10 px-3 py-1 font-mono text-xs font-semibold tracking-wider text-rose-600 dark:text-rose-300">
          HTTP {code}
        </span>

        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm text-muted">
          {message}{' '}
          <span className="mt-1 block font-mono text-xs text-muted/80">{location.pathname}</span>
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {showLogin && (
            <Link
              to={loginTo}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {loginLabel}
            </Link>
          )}

          <Link
            to={secondaryTo}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
              showLogin
                ? 'border border-border bg-secondary text-foreground hover:bg-card'
                : 'bg-primary text-white shadow-sm hover:opacity-90'
            }`}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            {secondaryLabel}
          </Link>
        </div>
      </section>
    </div>
  );
}
