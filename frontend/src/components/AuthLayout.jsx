import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';

/**
 * Shared warm editorial layout for attendee and admin authentication screens.
 */
export default function AuthLayout({
  title,
  subtitle,
  badge = 'Venuora Access',
  icon: Icon,
  children,
  footer,
}) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-4 py-10">
      <div className="w-full rounded-3xl border border-border bg-card p-7 shadow-brand sm:p-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to discovery
        </Link>

        <div className="mt-5 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            {Icon ? <Icon className="h-5 w-5" aria-hidden="true" /> : <Sparkles className="h-5 w-5" />}
          </div>
          <span className="inline-block rounded-full bg-secondary px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
            {badge}
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
        </div>

        <div className="mt-6">{children}</div>

        {footer && <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted">{footer}</div>}
      </div>
    </div>
  );
}
