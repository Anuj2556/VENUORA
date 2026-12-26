import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, Heart, MapPin, Ticket, Users } from 'lucide-react';
import { getEventByIdApi } from '../api/eventsApi.js';
import { getSavedEventsApi, saveEventApi, unsaveEventApi } from '../api/usersApi.js';
import { toEventViewModel } from '../api/eventAdapter.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency } from '../utils/formatters.js';
import StatusBadge from '../components/StatusBadge.jsx';
import BookingModal from '../components/BookingModal.jsx';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const [quantity, setQuantity] = useState(1);
  const [bookingError, setBookingError] = useState('');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadEvent() {
      setLoading(true);
      setError('');
      try {
        const data = await getEventByIdApi(id);
        if (active) {
          setEvent(data.event);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvent();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated || isAdmin || !id) return;
    let active = true;
    getSavedEventsApi()
      .then((data) => {
        if (active) {
          setIsSaved((data.savedEvents || []).some((ev) => ev._id === id));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin, id]);

  async function handleToggleSave() {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const data = isSaved ? await unsaveEventApi(id) : await saveEventApi(id);
      setIsSaved((data.savedEvents || []).some((ev) => ev._id === id));
    } catch (err) {
      setBookingError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-muted">
        Loading event details...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-rose-600 dark:text-rose-300">
          <p className="font-semibold">{error || 'Event not found.'}</p>
          <Link to="/" className="mt-4 inline-block text-sm font-medium text-primary underline">
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const vm = toEventViewModel(event);
  const bookingDisabled = vm.isPast || vm.isSoldOut;

  const parsedQty = Number(quantity);
  const isQtyValid =
    Number.isInteger(parsedQty) && parsedQty >= 1 && parsedQty <= event.availableSeats;
  const totalPrice = Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty * event.ticketPrice : 0;

  function handleOpenBooking(e) {
    e.preventDefault();
    setBookingError('');

    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setBookingError('Please enter a valid whole number of tickets (minimum 1).');
      return;
    }
    if (parsedQty > event.availableSeats) {
      setBookingError(`Only ${event.availableSeats} seat(s) available.`);
      return;
    }
    setBookingModalOpen(true);
  }

  function handleBookingConfirmed(booking) {
    setEvent((prev) => ({
      ...prev,
      availableSeats: Math.max(0, prev.availableSeats - booking.ticketQuantity),
    }));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 overflow-hidden rounded-3xl border border-border bg-card shadow-brand">
          <div className="relative aspect-[4/3] w-full bg-secondary">
            <img src={vm.image} alt={vm.name} className="h-full w-full object-cover" />
            <div className="absolute inset-x-4 top-4 flex items-center justify-between">
              <span className="rounded-full border border-border/80 bg-card/95 px-3.5 py-1 text-xs font-semibold text-foreground shadow-md backdrop-blur-md">
                {vm.category}
              </span>
              {!isAdmin && (
                <button
                  type="button"
                  aria-label={isSaved ? 'Remove from saved events' : 'Save event'}
                  onClick={handleToggleSave}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-md backdrop-blur-md transition ${
                    isSaved
                      ? 'border-primary bg-primary text-white'
                      : 'border-border/80 bg-card/95 text-foreground hover:bg-card'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                  {isSaved ? 'Saved' : 'Save'}
                </button>
              )}
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-muted">{vm.eventCode}</span>
              {vm.isPast ? (
                <StatusBadge variant="past">Event Ended</StatusBadge>
              ) : vm.isSoldOut ? (
                <StatusBadge variant="soldout">Sold Out</StatusBadge>
              ) : (
                <StatusBadge variant="available">{vm.availableSeats} seats available</StatusBadge>
              )}
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
              {vm.name}
            </h1>

            <div className="mt-5 grid grid-cols-1 gap-3 text-sm text-muted sm:grid-cols-2">
              <p className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 shrink-0 text-primary" />
                <span>{vm.formattedDate}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-primary" />
                <span>{vm.venue}</span>
              </p>
              <p className="flex items-center gap-2.5 sm:col-span-2">
                <Users className="h-4 w-4 shrink-0 text-primary" />
                <span>
                  {vm.availableSeats} of {vm.totalSeats} total seats remaining
                </span>
              </p>
            </div>

            <div className="mt-6 border-t border-border pt-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                About This Event
              </h2>
              <p className="mt-2 leading-relaxed text-foreground/90">
                {vm.description ||
                  'Join us for this curated Venuora experience. Reserve your seats before availability runs out.'}
              </p>
            </div>

            <div className="mt-6 border-t border-border pt-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Event Highlights
              </h2>
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {vm.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 rounded-2xl bg-secondary px-3.5 py-2.5 text-xs font-medium text-foreground"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-3xl border border-border bg-card p-6 shadow-brand">
          <p className="text-xs font-semibold uppercase text-muted">Ticket Price</p>
          <p className="mt-1 font-display text-3xl font-bold text-foreground">
            {vm.formattedPrice}
            <span className="text-sm font-normal text-muted"> / ticket</span>
          </p>

          {bookingError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300"
            >
              {bookingError}
            </div>
          )}

          {!isAuthenticated ? (
            <div className="mt-6 rounded-2xl bg-secondary p-4 text-center">
              <p className="text-sm text-muted">Sign in to reserve seats for this event.</p>
              <Link
                to="/login"
                className="mt-3 inline-flex w-full justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
              >
                Sign In to Book
              </Link>
            </div>
          ) : isAdmin ? (
            <div className="mt-6 rounded-2xl border border-border bg-secondary p-4 text-center">
              <p className="text-sm font-medium text-foreground">
                Admin accounts cannot book tickets. Sign in with an attendee account to reserve
                seats.
              </p>
              <Link
                to="/admin"
                className="mt-3 inline-flex w-full justify-center rounded-xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background hover:opacity-90"
              >
                Go to Admin Dashboard
              </Link>
            </div>
          ) : (
            <form onSubmit={handleOpenBooking} className="mt-6 space-y-4">
              <div>
                <label htmlFor="ticketQuantity" className="block text-sm font-medium text-foreground">
                  Ticket Quantity
                </label>
                <input
                  id="ticketQuantity"
                  type="number"
                  min="1"
                  max={event.availableSeats || 1}
                  step="1"
                  disabled={vm.isPast || vm.isSoldOut}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:bg-secondary"
                />
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
                <span className="font-medium text-muted">Total Price</span>
                <span data-testid="total-price" className="font-display text-xl font-bold text-foreground">
                  {formatCurrency(totalPrice)}
                </span>
              </div>

              <button
                type="submit"
                disabled={bookingDisabled || !isQtyValid}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Ticket className="h-4 w-4" />
                {vm.isPast ? 'Event Ended' : vm.isSoldOut ? 'Sold Out' : 'Book Tickets'}
              </button>
            </form>
          )}
        </aside>
      </div>

      <BookingModal
        event={event}
        open={bookingModalOpen}
        initialQuantity={parsedQty > 0 ? parsedQty : 1}
        onClose={() => setBookingModalOpen(false)}
        onBookingConfirmed={handleBookingConfirmed}
      />
    </div>
  );
}
