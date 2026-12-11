import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, ExternalLink, Plus, PlusCircle, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { formatCurrency, formatEventDate, isEventPast } from '../utils/formatters.js';
import StatusBadge from '../components/StatusBadge.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import AddSeatsModal from '../components/AddSeatsModal.jsx';

export default function AdminDashboardPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [seatsTarget, setSeatsTarget] = useState(null);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [seatsError, setSeatsError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function loadAllEvents() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/events?includePast=true');
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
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
      const data = await apiRequest(`/events/${seatsTarget._id}/add-seats`, {
        method: 'POST',
        body: { seats },
      });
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
      await apiRequest(`/events/${deleteTarget._id}`, { method: 'DELETE' });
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-navy">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create events, update pricing/schedules, add seat capacity, and manage listings.
          </p>
        </div>

        <Link
          to="/admin/events/new"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-coral-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-coral-600"
        >
          <Plus className="h-4 w-4" />
          Create Event
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Total Events</p>
          <p className="mt-2 text-2xl font-bold text-brand-navy">{events.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Upcoming Events</p>
          <p className="mt-2 text-2xl font-bold text-brand-coral-600">{upcomingCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Available Seats</p>
          <p className="mt-2 text-2xl font-bold text-brand-navy">{totalAvailable}</p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="p-12 text-center">
            <h2 className="text-lg font-semibold text-brand-navy">No events created yet</h2>
            <p className="mt-1 text-sm text-slate-600">
              Click Create Event to publish your first event on Venuora.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Date & Venue</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Seats</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((ev) => {
                  const past = isEventPast(ev.date);
                  return (
                    <tr key={ev._id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-brand-navy">{ev.name}</p>
                        <p className="text-xs font-mono text-slate-500">{ev.eventCode}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge variant={past ? 'past' : 'available'}>
                            {ev.category}
                          </StatusBadge>
                          {past && <StatusBadge variant="past">Past</StatusBadge>}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        <p>{formatEventDate(ev.date)}</p>
                        <p className="text-xs text-slate-500">{ev.venue}</p>
                      </td>
                      <td className="px-5 py-4 font-semibold text-brand-navy">
                        {formatCurrency(ev.ticketPrice)}
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-700">
                        {ev.availableSeats} / {ev.totalSeats}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/events/${ev._id}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            View
                          </Link>
                          <Link
                            to={`/admin/events/${ev._id}/edit`}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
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
                            className="inline-flex items-center gap-1 rounded-xl border border-brand-coral-200 bg-brand-coral-50 px-3 py-1.5 text-xs font-semibold text-brand-coral-700 hover:bg-brand-coral-100"
                          >
                            <PlusCircle className="h-3.5 w-3.5" />
                            Add Seats
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(ev)}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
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
