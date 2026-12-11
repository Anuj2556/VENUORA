import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, MapPin, Users } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatEventDate, isEventPast } from '../utils/formatters.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function EventDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated, isAdmin } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState(1);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadEvent() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest(`/events/${id}`);
        if (active) {
          setEvent(data.event);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadEvent();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-brand-navy-500">
        Loading event details...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-brand-coral-200 bg-brand-coral-50 p-6 text-center text-brand-coral-700">
          <p className="font-semibold">{error || 'Event not found.'}</p>
          <Link to="/" className="mt-4 inline-block text-sm font-medium text-brand-coral-600 underline">
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const past = isEventPast(event.date);
  const soldOut = event.availableSeats === 0;
  const bookingDisabled = past || soldOut || submitting;

  const parsedQty = Number(quantity);
  const isQtyValid =
    Number.isInteger(parsedQty) && parsedQty >= 1 && parsedQty <= event.availableSeats;
  const totalPrice = Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty * event.ticketPrice : 0;

  async function handleBook(e) {
    e.preventDefault();
    setBookingError('');
    setBookingSuccess('');

    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setBookingError('Please enter a valid whole number of tickets (minimum 1).');
      return;
    }
    if (parsedQty > event.availableSeats) {
      setBookingError(`Only ${event.availableSeats} seat(s) available.`);
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest(`/events/${event._id}/book`, {
        method: 'POST',
        body: { ticketQuantity: parsedQty },
      });
      setEvent((prev) => ({
        ...prev,
        availableSeats: prev.availableSeats - parsedQty,
      }));
      setBookingSuccess(
        `Booking confirmed! ${data.booking.ticketQuantity} ticket(s) reserved for ${formatCurrency(data.booking.totalPrice)}.`,
      );
      setQuantity(1);
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-navy-600 hover:text-brand-navy-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-brand-navy-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-brand-coral-50 px-2.5 py-1 text-xs font-semibold text-brand-coral-700">
              {event.category}
            </span>
            <span className="text-xs font-mono text-brand-navy-500">{event.eventCode}</span>
            {past ? (
              <StatusBadge variant="past">Event Ended</StatusBadge>
            ) : soldOut ? (
              <StatusBadge variant="soldout">Sold Out</StatusBadge>
            ) : (
              <StatusBadge variant="available">{event.availableSeats} seats available</StatusBadge>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold text-brand-navy">{event.name}</h1>

          <div className="mt-6 space-y-3 text-sm text-brand-navy-700">
            <p className="flex items-center gap-2.5">
              <Calendar className="h-4 w-4 text-brand-coral-500" />
              <span>{formatEventDate(event.date)}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-brand-coral-500" />
              <span>{event.venue}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-brand-coral-500" />
              <span>
                {event.availableSeats} of {event.totalSeats} total seats remaining
              </span>
            </p>
          </div>

          <div className="mt-6 border-t border-brand-navy-100 pt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-navy-500">
              About This Event
            </h2>
            <p className="mt-2 leading-relaxed text-brand-navy-600">
              {event.description ||
                'Join us for this curated Venuora experience. Reserve your seats before availability runs out.'}
            </p>
          </div>
        </div>

        <aside className="rounded-2xl border border-brand-navy-200 bg-white p-6 shadow-sm h-fit">
          <p className="text-xs font-semibold uppercase text-brand-navy-500">Ticket Price</p>
          <p className="mt-1 text-3xl font-bold text-brand-navy">
            {formatCurrency(event.ticketPrice)}
            <span className="text-sm font-normal text-brand-navy-500"> / ticket</span>
          </p>

          {bookingSuccess && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-brand-coral-200 bg-brand-coral-50 p-3.5 text-sm text-brand-navy-800"
            >
              <p className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {bookingSuccess}
              </p>
              <Link
                to="/my-bookings"
                className="mt-2 inline-block font-semibold text-brand-coral-700 underline"
              >
                View in My Bookings
              </Link>
            </div>
          )}

          {bookingError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-brand-coral-200 bg-brand-coral-50 p-3 text-sm text-brand-coral-700"
            >
              {bookingError}
            </div>
          )}

          {!isAuthenticated ? (
            <div className="mt-6 rounded-xl bg-brand-navy-50 p-4 text-center">
              <p className="text-sm text-brand-navy-600">Sign in to book tickets for this event.</p>
              <Link
                to="/login"
                className="mt-3 inline-flex w-full justify-center rounded-xl bg-brand-coral-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-coral-600"
              >
                Sign In to Book
              </Link>
            </div>
          ) : isAdmin ? (
            <div className="mt-6 rounded-xl border border-brand-coral-200 bg-brand-coral-50 p-4 text-center">
              <p className="text-sm font-medium text-brand-navy">
                Admin accounts cannot book tickets. Sign in with a regular user account to reserve
                seats.
              </p>
              <Link
                to="/admin"
                className="mt-3 inline-flex w-full justify-center rounded-xl bg-brand-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-800"
              >
                Go to Admin Dashboard
              </Link>
            </div>
          ) : (
            <form onSubmit={handleBook} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="ticketQuantity"
                  className="block text-sm font-medium text-brand-navy-700"
                >
                  Ticket Quantity
                </label>
                <input
                  id="ticketQuantity"
                  type="number"
                  min="1"
                  max={event.availableSeats || 1}
                  step="1"
                  disabled={past || soldOut}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-brand-navy-200 px-3 py-2 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20 disabled:bg-brand-navy-100"
                />
              </div>

              <div className="flex items-center justify-between border-t border-brand-navy-100 pt-4 text-sm">
                <span className="font-medium text-brand-navy-600">Total Price</span>
                <span data-testid="total-price" className="text-xl font-bold text-brand-navy">
                  {formatCurrency(totalPrice)}
                </span>
              </div>

              <button
                type="submit"
                disabled={bookingDisabled || !isQtyValid}
                className="w-full rounded-xl bg-brand-coral-500 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-coral-600 disabled:cursor-not-allowed disabled:bg-brand-navy-300"
              >
                {past
                  ? 'Event Ended'
                  : soldOut
                    ? 'Sold Out'
                    : submitting
                      ? 'Confirming Booking...'
                      : 'Book Tickets'}
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
