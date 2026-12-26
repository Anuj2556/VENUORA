import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, ExternalLink, Plus, PlusCircle, Trash2 } from 'lucide-react';
import { addSeatsApi, deleteEventApi, listEventsApi } from '../api/eventsApi.js';
import { formatCurrency, formatEventDate, isEventPast } from '../utils/formatters.js';
import AdminNav from '../components/AdminNav.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import AddSeatsModal from '../components/AddSeatsModal.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function AdminDashboardPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fetchError, setFetchError] = useState('');

  const [seatsTarget, setSeatsTarget] = useState(null);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [seatsError, setSeatsError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function loadAllEvents() {
    setLoading(true);
    setFetchError('');
    try {
      const data = await listEventsApi('includePast=true');
      setEvents(data.events || []);
    } catch (err) {
      setFetchError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAllEvents();
  }, []);

  async function handleAddSeats(seats) {
    if (!seatsTarget) return;
    setSeatsLoading(true);
    setSeatsError('');
    try {
      const data = await addSeatsApi(seatsTarget._id, seats);
      setEvents((prev) =>
        prev.map((item) => (item._id === seatsTarget._id ? data.event : item)),
      );
      setSeatsTarget(null);
    } catch (err) {
      setSeatsError(err.message);
    } finally {
      setSeatsLoading(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setError('');
    try {
      await deleteEventApi(deleteTarget._id);
      setEvents((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleteLoading(false);
    }
  }

  const upcomingCount = events.filter((ev) => !isEventPast(ev.date)).length;
  const totalAvailable = events.reduce((sum, ev) => sum + (ev.availableSeats || 0), 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Create events, update pricing/schedules, add seat capacity, and oversee bookings.
          </p>
        </div>

        <Link
          to="/admin/events/new"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Create Event
        </Link>
      </div>

      <AdminNav />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-brand">
          <p className="text-xs font-semibold uppercase text-muted">Total Events</p>
          <p className="mt-2 font-display text-2xl font-bold text-foreground">{events.length}</p>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5 shadow-brand">
          <p className="text-xs font-semibold uppercase text-muted">Upcoming Events</p>
          <p className="mt-2 font-display text-2xl font-bold text-primary">{upcomingCount}</p>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5 shadow-brand">
          <p className="text-xs font-semibold uppercase text-muted">Available Seats</p>
          <p className="mt-2 font-display text-2xl font-bold text-foreground">{totalAvailable}</p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-brand">
        {loading ? (
          <div className="p-8 text-center text-muted">Loading events...</div>
        ) : fetchError ? (
          <div className="p-4">
            <NotFoundPage
              compact
              code="404"
              title="Unable to Fetch Events"
              message={fetchError}
              onRetry={loadAllEvents}
            />
          </div>
        ) : events.length === 0 ? (
          <div className="p-12 text-center">
            <h2 className="font-display text-lg font-bold text-foreground">No events created yet</h2>
            <p className="mt-1 text-sm text-muted">
              Click Create Event to publish your first event on Venuora.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead className="bg-secondary text-left text-xs font-semibold uppercase text-muted">
                <tr>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Date & Venue</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Seats</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {events.map((ev) => {
                  const past = isEventPast(ev.date);
                  return (
                    <tr key={ev._id} className="hover:bg-secondary/40">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-foreground">{ev.name}</p>
                        <p className="text-xs font-mono text-muted">{ev.eventCode}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge variant={past ? 'past' : 'available'}>
                            {ev.category}
                          </StatusBadge>
                          {past && <StatusBadge variant="past">Past</StatusBadge>}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-muted">
                        <p>{formatEventDate(ev.date)}</p>
                        <p className="text-xs">{ev.venue}</p>
                      </td>
                      <td className="px-5 py-4 font-semibold text-foreground">
                        {formatCurrency(ev.ticketPrice)}
                      </td>
                      <td className="px-5 py-4 font-medium text-foreground">
                        {ev.availableSeats} / {ev.totalSeats}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/events/${ev._id}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            View
                          </Link>
                          <Link
                            to={`/admin/events/${ev._id}/edit`}
                            className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setSeatsError('');
                              setSeatsTarget(ev);
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20"
                          >
                            <PlusCircle className="h-3.5 w-3.5" />
                            Add Seats
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(ev)}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AddSeatsModal
        event={seatsTarget}
        open={Boolean(seatsTarget)}
        loading={seatsLoading}
        error={seatsError}
        onConfirm={handleAddSeats}
        onCancel={() => setSeatsTarget(null)}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Event"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name}" (${deleteTarget.eventCode})?`
            : ''
        }
        confirmLabel="Delete Event"
        variant="danger"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
