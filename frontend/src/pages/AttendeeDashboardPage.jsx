import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Heart, LayoutDashboard, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getMyBookingsApi } from '../api/bookingsApi.js';
import { getSavedEventsApi, unsaveEventApi } from '../api/usersApi.js';
import { formatCurrency, formatEventDate, isEventPast } from '../utils/formatters.js';
import EventCard from '../components/EventCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function AttendeeDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [bookings, setBookings] = useState([]);
  const [savedEvents, setSavedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [bookingsData, savedData] = await Promise.all([
          getMyBookingsApi(),
          getSavedEventsApi(),
        ]);
        if (active) {
          setBookings(bookingsData.bookings || []);
          setSavedEvents(savedData.savedEvents || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  async function handleUnsave(eventId) {
    try {
      const data = await unsaveEventApi(eventId);
      setSavedEvents(data.savedEvents || []);
    } catch (err) {
      setError(err.message);
    }
  }

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const upcomingBookings = confirmedBookings.filter((b) => b.event && !isEventPast(b.event.date));
  const totalTickets = confirmedBookings.reduce((sum, b) => sum + (b.ticketQuantity || 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">
            Attendee Hub
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-foreground">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Track upcoming passes, saved events, and account preferences.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-border bg-card p-1">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'overview' ? 'bg-primary text-white' : 'text-muted hover:text-foreground'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Overview
          </button>
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'saved' ? 'bg-primary text-white' : 'text-muted hover:text-foreground'
            }`}
          >
            <Heart className="h-4 w-4" />
            Saved Events ({savedEvents.length})
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-10 text-center text-muted">
          Loading your dashboard...
        </div>
      ) : tab === 'overview' ? (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-brand">
              <p className="text-xs font-semibold uppercase text-muted">Upcoming Reservations</p>
              <p className="mt-2 font-display text-3xl font-bold text-foreground">
                {upcomingBookings.length}
              </p>
            </div>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-brand">
              <p className="text-xs font-semibold uppercase text-muted">Confirmed Tickets</p>
              <p className="mt-2 font-display text-3xl font-bold text-primary">{totalTickets}</p>
            </div>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-brand">
              <p className="text-xs font-semibold uppercase text-muted">Saved Events</p>
              <p className="mt-2 font-display text-3xl font-bold text-foreground">
                {savedEvents.length}
              </p>
            </div>
          </div>

          <section className="rounded-3xl border border-border bg-card p-6 shadow-brand">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold text-foreground">Recent Bookings</h2>
              <Link to="/my-bookings" className="text-sm font-semibold text-primary hover:underline">
                View all bookings
              </Link>
            </div>

            {bookings.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-border p-8 text-center">
                <Ticket className="mx-auto h-8 w-8 text-muted" />
                <p className="mt-2 text-sm text-muted">You haven&apos;t booked any events yet.</p>
                <Link
                  to="/"
                  className="mt-4 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
                >
                  Discover Events
                </Link>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-border">
                {bookings.slice(0, 4).map((b) => (
                  <div
                    key={b._id}
                    className="flex flex-wrap items-center justify-between gap-4 py-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <StatusBadge variant={b.status}>{b.status}</StatusBadge>
                        <p className="font-semibold text-foreground">
                          {b.event?.name || 'Event'}
                        </p>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                        <Calendar className="h-3.5 w-3.5 text-primary" />
                        {b.event ? formatEventDate(b.event.date) : ''} · {b.ticketQuantity} ticket(s)
                      </p>
                    </div>
                    <p className="font-display text-lg font-bold text-foreground">
                      {formatCurrency(b.totalPrice)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="mt-8">
          {savedEvents.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
              <Heart className="mx-auto h-9 w-9 text-muted" />
              <h2 className="mt-3 font-display text-lg font-bold text-foreground">
                No saved events yet
              </h2>
              <p className="mt-1 text-sm text-muted">
                Tap the heart icon on any event card to bookmark it here.
              </p>
              <Link
                to="/"
                className="mt-4 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white"
              >
                Explore Events
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {savedEvents.map((ev) => (
                <EventCard
                  key={ev._id}
                  event={ev}
                  isSaved
                  onToggleSave={handleUnsave}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
