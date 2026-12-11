import { useEffect, useState } from 'react';
import { PlusCircle, X } from 'lucide-react';

/**
 * Custom round-edged modal allowing admins to add seats to an event.
 */
export default function AddSeatsModal({ event, open, loading, error, onConfirm, onCancel }) {
  const [seats, setSeats] = useState('10');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (open) {
      setSeats('10');
      setValidationError('');
    }
  }, [open, event]);

  if (!open || !event) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const parsed = Number(seats);
    if (!Number.isInteger(parsed) || parsed < 1) {
      setValidationError('Please enter a whole number of at least 1 seat.');
      return;
    }
    setValidationError('');
    onConfirm(parsed);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-seats-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-brand-coral-100 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="add-seats-modal-title" className="text-lg font-bold text-brand-navy">
              Add Seats
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {event.name} ({event.availableSeats} / {event.totalSeats} seats)
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            disabled={loading}
            onClick={onCancel}
            className="rounded-xl p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {(validationError || error) && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {validationError || error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="seatsToAdd" className="block text-sm font-medium text-slate-700">
              Seats to Add
            </label>
            <input
              id="seatsToAdd"
              type="number"
              min="1"
              step="1"
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-coral-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-coral-600 disabled:opacity-60"
            >
              <PlusCircle className="h-4 w-4" />
              {loading ? 'Adding...' : 'Confirm Add Seats'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
