import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Clock3, MapPin, Ticket, RotateCw } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { formatCurrency, formatEventDate, isEventPast } from '../utils/formatters.js';
import StatusBadge from '../components/StatusBadge.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';

const FILTERS = [
  { id: 'all', label: 'All tickets' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past events' },
  { id: 'cancelled', label: 'Cancelled tickets' },
];

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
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

  useEffect(() => { loadBookings(); }, []);

  async function handleConfirmCancel() {
    if (!selectedBooking) return;
    setCancelling(true);
    setError('');
    setActionMessage('');
    try {
      const data = await apiRequest(`/bookings/${selectedBooking._id}/cancel`, { method: 'POST' });
      setBookings((prev) => prev.map((item) => item._id === selectedBooking._id ? data.booking : item));
      setActionMessage('Booking cancelled and seats restored successfully.');
      setSelectedBooking(null);
    } catch (err) {
      setError(err.message);
      setSelectedBooking(null);
    } finally {
      setCancelling(false);
    }
  }

  const upcomingCount = bookings.filter((booking) => booking.status === 'confirmed' && booking.event && !isEventPast(booking.event.date)).length;
  const totalPaid = bookings.filter((booking) => booking.status === 'confirmed').reduce((sum, booking) => sum + (booking.totalPrice || 0), 0);
  const visibleBookings = bookings.filter((booking) => {
    const past = booking.event ? isEventPast(booking.event.date) : true;
    if (activeFilter === 'upcoming') return booking.status === 'confirmed' && !past;
    if (activeFilter === 'past') return booking.status === 'confirmed' && past;
    if (activeFilter === 'cancelled') return booking.status === 'cancelled';
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[.16em] text-brand-coral-700">Your plans</span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-brand-navy-900 sm:text-4xl">My bookings</h1>
          <p className="mt-2 text-sm text-brand-navy-600">Tickets, event details, and updates in one place.</p>
        </div>
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-navy-800">
          Find an event <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </header>

      <section aria-label="Booking summary" className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-brand-navy-200 bg-white p-5 shadow-sm">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-coral-50 text-brand-coral-700"><Ticket className="h-5 w-5" aria-hidden="true" /></span>
          <div><p className="text-xs font-medium text-brand-navy-500">Upcoming bookings</p><p className="text-2xl font-bold tabular-nums text-brand-navy-900">{upcomingCount}</p></div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-brand-navy-200 bg-white p-5 shadow-sm">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eee1bd] text-[#6c5527]"><Clock3 className="h-5 w-5" aria-hidden="true" /></span>
          <div><p className="text-xs font-medium text-brand-navy-500">Total paid</p><p className="text-2xl font-bold tabular-nums text-brand-navy-900">{formatCurrency(totalPaid)}</p></div>
        </div>
      </section>

      {actionMessage && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{actionMessage}</div>}
      {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><span>{error}</span><button type="button" onClick={loadBookings} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rose-200 bg-white px-3 font-semibold text-rose-700 hover:bg-rose-100"><RotateCw className="h-4 w-4" aria-hidden="true" />Retry</button></div>}

      <section aria-label="Your tickets">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-navy-200 pb-3">
          <h2 className="text-lg font-bold text-brand-navy-900">Your tickets <span className="ml-1 text-sm font-medium text-brand-navy-500">({bookings.length})</span></h2>
          {!loading && bookings.length > 0 && <div className="flex max-w-full gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter bookings">
            {FILTERS.map((filter) => <button key={filter.id} type="button" aria-pressed={activeFilter === filter.id} onClick={() => setActiveFilter(filter.id)} className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition ${activeFilter === filter.id ? 'bg-brand-navy-900 text-white' : 'border border-brand-navy-200 bg-white text-brand-navy-600 hover:bg-brand-navy-50'}`}>{filter.label}</button>)}
          </div>}
        </div>

        <div className="mt-4 space-y-4">
          {loading && Array.from({ length: 2 }, (_, index) => <div key={index} className="h-40 animate-pulse rounded-2xl border border-brand-navy-200 bg-white" />)}
          {!loading && bookings.length === 0 && <div className="rounded-2xl border border-dashed border-brand-navy-300 bg-white px-6 py-12 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-coral-50 text-brand-coral-700"><Ticket className="h-7 w-7" aria-hidden="true" /></span>
            <h3 className="mt-4 text-xl font-bold text-brand-navy-900">Your next great night starts here</h3>
            <p className="mt-1 text-sm text-brand-navy-600">Browse the events and book a seat when something catches your eye.</p>
            <Link to="/" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-coral-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-coral-600">Explore events <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>}
          {!loading && bookings.length > 0 && visibleBookings.length === 0 && <div className="rounded-2xl border border-brand-navy-200 bg-white px-6 py-10 text-center"><p className="font-semibold text-brand-navy-800">No {FILTERS.find((filter) => filter.id === activeFilter)?.label.toLowerCase()} to show.</p><button type="button" onClick={() => setActiveFilter('all')} className="mt-2 text-sm font-semibold text-brand-coral-700 hover:text-brand-coral-800">View all tickets</button></div>}

          {!loading && visibleBookings.map((booking) => {
            const eventInfo = booking.event;
            const past = eventInfo ? isEventPast(eventInfo.date) : true;
            const canCancel = booking.status === 'confirmed' && !past;
            return (
              <article key={booking._id} className="overflow-hidden rounded-2xl border border-brand-navy-200 bg-white shadow-sm">
                <div className="grid sm:grid-cols-[1fr_auto]">
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge variant={booking.status}>{booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}</StatusBadge>
                      {past && booking.status === 'confirmed' && <StatusBadge variant="past">Past event</StatusBadge>}
                      {eventInfo?.eventCode && <span className="text-xs font-mono font-medium text-brand-navy-500">{eventInfo.eventCode}</span>}
                    </div>
                    <h3 className="mt-3 text-xl font-bold tracking-tight text-brand-navy-900">{eventInfo?.name || 'Event unavailable'}</h3>
                    {eventInfo && <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-brand-navy-600">
                      <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-brand-coral-600" aria-hidden="true" />{formatEventDate(eventInfo.date)}</span>
                      <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-coral-600" aria-hidden="true" />{eventInfo.venue}</span>
                    </div>}
                    <p className="mt-3 text-xs text-brand-navy-500">Booked {formatEventDate(booking.bookingDate)} <span aria-hidden="true">·</span> {booking.ticketQuantity} ticket(s) <span aria-hidden="true">·</span> {formatCurrency(booking.ticketPriceAtBooking)} each</p>
                  </div>
                  <aside className="flex flex-row items-center justify-between gap-4 border-t border-brand-navy-100 bg-brand-navy-50/60 p-5 sm:min-w-52 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:p-6">
                    <div className="sm:text-right"><p className="text-xs text-brand-navy-500">Total paid</p><p className="text-xl font-bold tabular-nums text-brand-navy-900">{formatCurrency(booking.totalPrice)}</p></div>
                    <div className="flex items-center gap-2">
                      {eventInfo && <Link to={`/events/${eventInfo._id}`} className="inline-flex min-h-10 items-center rounded-full border border-brand-navy-200 bg-white px-3 text-sm font-semibold text-brand-navy-700 hover:bg-brand-navy-100">Event details</Link>}
                      {canCancel && <button type="button" onClick={() => setSelectedBooking(booking)} className="min-h-10 rounded-full border border-rose-200 bg-white px-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50">Cancel Booking</button>}
                    </div>
                  </aside>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <ConfirmModal open={Boolean(selectedBooking)} title="Cancel Booking" message={selectedBooking ? `Cancel ${selectedBooking.ticketQuantity} ticket(s) for "${selectedBooking.event?.name}"? The seats will be released.` : ''} confirmLabel="Confirm Cancellation" variant="danger" loading={cancelling} onConfirm={handleConfirmCancel} onCancel={() => setSelectedBooking(null)} />
    </div>
  );
}

