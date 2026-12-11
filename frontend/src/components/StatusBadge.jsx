const STYLES = {
  confirmed: 'bg-brand-coral-50 text-brand-coral-700 ring-brand-coral-500/25',
  cancelled: 'bg-brand-coral-50 text-brand-coral-700 ring-brand-coral-500/25',
  available: 'bg-brand-coral-50 text-brand-coral-700 ring-brand-coral-500/25',
  soldout: 'bg-brand-navy-100 text-brand-navy-600 ring-brand-navy-400/20',
  past: 'bg-brand-navy-100 text-brand-navy-700 ring-brand-navy-400/25',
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
