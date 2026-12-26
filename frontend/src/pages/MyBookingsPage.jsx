import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { cancelBookingApi, getMyBookingsApi } from '../api/bookingsApi.js';
import { getCategoryImage } from '../api/eventAdapter.js';
import { formatCurrency, formatEventDate, isEventPast } from '../utils/formatters.js';
import StatusBadge from '../components/StatusBadge.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fetchError, setFetchError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  async function loadBookings() {
    setLoading(true);
    setFetchError('');
    try {
      const data = await getMyBookingsApi();
      setBookings(data.bookings || []);
    } catch (err) {
      setFetchError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function handleConfirmCancel() {
    if (!selectedBooking) return;
    setCancelling(true);
    setError('');
    setActionMessage('');

    try {
      const data = await cancelBookingApi(selectedBooking._id);
      setBookings((prev) =>
        prev.map((item) => (item._id === selectedBooking._id ? data.booking : item)),
      );
      setActionMessage('Booking cancelled and seats restored successfully.');
      setSelectedBooking(null);
    } catch (err) {
      setError(err.message);
      setSelectedBooking(null);
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">My Bookings</h1>
          <p className="mt-1 text-sm text-muted">
            View your reservation receipts and cancel eligible upcoming bookings.
          </p>
        </div>
        <Link
          to="/"
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          Browse Events
        </Link>
      </div>

      {actionMessage && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300"
        >
          {actionMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <div className="mt-8 space-y-4">
        {loading && (
          <div className="rounded-3xl border border-border bg-card p-8 text-center text-muted">
            Loading your bookings...
          </div>
        )}

        {!loading && fetchError && (
          <NotFoundPage
            compact
            code="404"
            title="Unable to Fetch Bookings"
            message={fetchError}
            onRetry={loadBookings}
          />
        )}

        {!loading && !fetchError && bookings.length === 0 && (
          <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
            <Ticket className="mx-auto h-10 w-10 text-muted" />
            <h2 className="mt-3 font-display text-lg font-bold text-foreground">No bookings yet</h2>
            <p className="mt-1 text-sm text-muted">
              Explore upcoming events and book your first pass on Venuora.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white"
            >
              Discover Events
            </Link>
          </div>
        )}

        {!loading &&
          bookings.map((booking) => {
            const eventInfo = booking.event;
            const past = eventInfo ? isEventPast(eventInfo.date) : true;
            const canCancel = booking.status === 'confirmed' && !past;

            return (
              <article
                key={booking._id}
                className="flex flex-col justify-between gap-5 rounded-3xl border border-border bg-card p-5 shadow-brand sm:flex-row sm:items-center sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {eventInfo && (
                    <img
                      src={getCategoryImage(eventInfo.category)}
                      alt={eventInfo.name}
                      className="h-24 w-full rounded-2xl object-cover sm:w-32 shrink-0"
                    />
                  )}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge variant={booking.status}>
                        {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
                      </StatusBadge>
                      {past && booking.status === 'confirmed' && (
                        <StatusBadge variant="past">Event Started</StatusBadge>
                      )}
                    </div>

                    <h2 className="font-display text-lg font-bold text-foreground">
                      {eventInfo?.name || 'Event Unavailable'}
                    </h2>

                    {eventInfo && (
                      <div className="flex flex-wrap gap-4 text-sm text-muted">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-primary" />
                          {formatEventDate(eventInfo.date)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-primary" />
                          {eventInfo.venue}
                        </span>
                      </div>
                    )}

                    <p className="text-xs text-muted">
                      Booked on {formatEventDate(booking.bookingDate)} · {booking.ticketQuantity}{' '}
                      ticket(s) × {formatCurrency(booking.ticketPriceAtBooking)} (demo pass — no
                      payment charged)
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-muted">Total</p>
                    <p className="font-display text-xl font-bold text-foreground">
                      {formatCurrency(booking.totalPrice)}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(booking)}
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </article>
            );
          })}
      </div>

      <ConfirmModal
        open={Boolean(selectedBooking)}
        title="Cancel Booking"
        message={
          selectedBooking
            ? `Are you sure you want to cancel ${selectedBooking.ticketQuantity} ticket(s) for "${selectedBooking.event?.name}"? Seats will be released immediately.`
            : ''
        }
        confirmLabel="Confirm Cancellation"
        variant="danger"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setSelectedBooking(null)}
      />
    </div>
  );
}
