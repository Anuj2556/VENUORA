const STYLES = {
  confirmed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-500/30',
  cancelled: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-rose-500/30',
  available: 'bg-primary/10 text-primary ring-primary/25',
  soldout: 'bg-secondary text-muted ring-border',
  past: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-amber-500/30',
};

export default function StatusBadge({ variant = 'available', children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        STYLES[variant] || STYLES.available
      }`}
    >
      {children}
    </span>
  );
}
