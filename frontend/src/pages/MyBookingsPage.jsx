import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { formatCurrency, formatEventDate, isEventPast } from '../utils/formatters.js';
import StatusBadge from '../components/StatusBadge.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  async function loadBookings() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/bookings/me');
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message);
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
      const data = await apiRequest(`/bookings/${selectedBooking._id}/cancel`, {
        method: 'POST',
      });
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
          <h1 className="text-3xl font-bold text-brand-navy">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-600">
            View your ticket receipts and manage upcoming reservations.
          </p>
        </div>
        <Link
          to="/"
          className="rounded-xl bg-brand-coral-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-coral-600"
        >
          Browse Events
        </Link>
      </div>

      {actionMessage && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {actionMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="mt-8 space-y-4">
        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
            Loading your bookings...
          </div>
        )}

        {!loading && bookings.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Ticket className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 text-lg font-semibold text-brand-navy">No bookings yet</h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore upcoming events and book your first ticket on Venuora.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex rounded-xl bg-brand-coral-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-coral-600"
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
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusBadge variant={booking.status}>
                      {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
                    </StatusBadge>
                    {eventInfo?.eventCode && (
                      <span className="text-xs font-mono text-slate-500">{eventInfo.eventCode}</span>
                    )}
                    {past && booking.status === 'confirmed' && (
                      <StatusBadge variant="past">Event Started</StatusBadge>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-brand-navy">
                    {eventInfo?.name || 'Event Unavailable'}
                  </h2>

                  {eventInfo && (
                    <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-brand-coral-500" />
                        {formatEventDate(eventInfo.date)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-brand-coral-500" />
                        {eventInfo.venue}
                      </span>
                    </div>
                  )}

                  <p className="text-xs text-slate-500">
                    Booked on {formatEventDate(booking.bookingDate)} · {booking.ticketQuantity}{' '}
                    ticket(s) × {formatCurrency(booking.ticketPriceAtBooking)}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-500">Total Paid</p>
                    <p className="text-xl font-bold text-brand-navy">
                      {formatCurrency(booking.totalPrice)}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(booking)}
                      className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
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
