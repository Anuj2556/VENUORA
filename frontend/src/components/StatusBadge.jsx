const STYLES = {
  confirmed: 'bg-emerald-50 text-emerald-800 ring-emerald-700/20',
  cancelled: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  available: 'bg-emerald-50 text-emerald-800 ring-emerald-700/20',
  soldout: 'bg-brand-navy-100 text-brand-navy-600 ring-brand-navy-400/20',
  past: 'bg-brand-navy-100 text-brand-navy-700 ring-brand-navy-400/25',
};

export default function StatusBadge({ variant = 'available', children }) {
  return (
    <span className={`inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset ${STYLES[variant] || STYLES.available}`}>
      {children}
    </span>
  );
}
