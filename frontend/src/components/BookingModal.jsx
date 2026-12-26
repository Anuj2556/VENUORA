import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Info, Ticket, X } from 'lucide-react';
import { bookEventApi } from '../api/bookingsApi.js';
import { formatCurrency, formatEventDate } from '../utils/formatters.js';

/**
 * Backend-connected BookingModal triggered from EventDetailsPage.
 * Explicitly clarifies that no real payment is collected in this demo environment.
 */
export default function BookingModal({
  event,
  open,
  initialQuantity = 1,
  onClose,
  onBookingConfirmed,
}) {
  const [quantity, setQuantity] = useState(initialQuantity);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (open) {
      setQuantity(initialQuantity);
      setError('');
      setConfirmedBooking(null);
    }
  }, [open, initialQuantity]);

  useEffect(() => {
    if (!open) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open || !event) return null;

  const parsedQty = Number(quantity);
  const isQtyValid =
    Number.isInteger(parsedQty) && parsedQty >= 1 && parsedQty <= event.availableSeats;
  const totalPrice = Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty * event.ticketPrice : 0;

  async function handleConfirmBooking(e) {
    e.preventDefault();
    setError('');

    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setError('Please enter a valid whole number of tickets (minimum 1).');
      return;
    }
    if (parsedQty > event.availableSeats) {
      setError(`Only ${event.availableSeats} seat(s) available.`);
      return;
    }

    setSubmitting(true);
    try {
      const data = await bookEventApi(event._id, parsedQty);
      setConfirmedBooking(data.booking);
      onBookingConfirmed?.(data.booking);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="booking-modal-title"
              className="font-display text-xl font-bold text-foreground"
            >
              {confirmedBooking ? 'Booking Confirmed' : 'Confirm Your Seats'}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {event.name} · {formatEventDate(event.date)}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close booking modal"
            disabled={submitting}
            onClick={onClose}
            className="rounded-xl p-1.5 text-muted hover:bg-secondary hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="mt-5 space-y-5">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Booking confirmed by server!
              </p>
              <p className="mt-1 text-xs opacity-90">
                No real payment was taken and no external email/PDF ticket was issued.
              </p>
            </div>

            <div className="space-y-2 rounded-2xl bg-secondary p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Booking ID</span>
                <span className="font-mono font-semibold text-foreground">
                  {confirmedBooking._id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Tickets</span>
                <span className="font-semibold text-foreground">
                  {confirmedBooking.ticketQuantity}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Total Price</span>
                <span className="font-bold text-foreground">
                  {formatCurrency(confirmedBooking.totalPrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Status</span>
                <span className="font-semibold capitalize text-emerald-600 dark:text-emerald-400">
                  {confirmedBooking.status}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Stay on Event
              </button>
              <Link
                to="/my-bookings"
                onClick={onClose}
                className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
              >
                View My Bookings
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirmBooking} className="mt-5 space-y-4">
            <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-secondary/70 p-3.5 text-xs text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>
                No payment gateway is connected. Confirming reserves real seats atomically in
                Venuora&apos;s database without charging you.
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="modalTicketQty" className="block text-sm font-medium text-foreground">
                Ticket Quantity ({event.availableSeats} available)
              </label>
              <input
                id="modalTicketQty"
                type="number"
                min="1"
                max={event.availableSeats || 1}
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-secondary p-4 text-sm">
              <div>
                <p className="text-xs text-muted">Price per ticket</p>
                <p className="font-semibold text-foreground">{formatCurrency(event.ticketPrice)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted">Total Price</p>
                <p data-testid="modal-total-price" className="font-display text-xl font-bold text-foreground">
                  {formatCurrency(totalPrice)}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !isQtyValid}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
              >
                <Ticket className="h-4 w-4" />
                {submitting ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
