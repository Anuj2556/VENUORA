import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Custom round-edged themed modal dialog replacing native browser confirm/alert popups.
 */
export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !loading) {
        onCancel();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const confirmClasses =
    variant === 'danger'
      ? 'bg-brand-coral-600 hover:bg-brand-coral-700 focus:ring-brand-coral-500/30'
      : 'bg-brand-coral-500 hover:bg-brand-coral-600 focus:ring-brand-coral-500/30';

  return (
    <div
      className="confirm-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-brand-coral-100 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="confirm-modal-title" className="text-lg font-bold text-brand-navy">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close modal"
            disabled={loading}
            onClick={onCancel}
            className="rounded-xl p-1 text-brand-navy-400 hover:bg-brand-navy-100 hover:text-brand-navy-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-brand-navy-600">{message}</p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-xl border border-brand-navy-200 px-4 py-2 text-sm font-medium text-brand-navy-700 transition hover:bg-brand-navy-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2 text-sm font-semibold text-white transition focus:outline-none focus:ring-4 disabled:opacity-60 ${confirmClasses}`}
          >
            {loading ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

