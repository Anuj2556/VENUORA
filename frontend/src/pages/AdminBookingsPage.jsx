import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { getAdminBookingsApi } from '../api/adminApi.js';
import { formatCurrency, formatEventDate } from '../utils/formatters.js';
import AdminNav from '../components/AdminNav.jsx';
import CustomSelect from '../components/CustomSelect.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import NotFoundPage from './NotFoundPage.jsx';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = useCallback(async (q, st) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('search', q.trim());
      if (st) params.set('status', st);
      const data = await getAdminBookingsApi(params.toString());
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings('', '');
  }, [fetchBookings]);

  function handleFilter(e) {
    e.preventDefault();
    fetchBookings(search, status);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Bookings & Orders</h1>
        <p className="mt-1 text-sm text-muted">
          Inspect attendee reservations, price snapshots, and cancellation history.
        </p>
      </div>

      <AdminNav />

      <form
        onSubmit={handleFilter}
        className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:grid-cols-4"
      >
        <div className="sm:col-span-2">
          <label htmlFor="admin-booking-search" className="block text-xs font-semibold uppercase text-muted">
            Search Orders
          </label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
            <input
              id="admin-booking-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Attendee name, email, event, or booking ID"
              className="w-full rounded-xl border border-border bg-card py-2 pl-9 pr-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <CustomSelect
            id="booking-status"
            label="Status"
            value={status}
            onChange={(val) => {
              setStatus(val);
              fetchBookings(search, val);
            }}
            options={STATUS_OPTIONS}
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Filter Orders
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-brand">
        {loading ? (
          <div className="p-10 text-center text-muted">Loading bookings...</div>
        ) : error ? (
          <div className="p-4">
            <NotFoundPage
              compact
              code="404"
              title="Unable to Fetch Bookings"
              message={error}
              onRetry={() => fetchBookings(search, status)}
            />
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-10 text-center text-muted">No matching bookings found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead className="bg-secondary text-left text-xs font-semibold uppercase text-muted">
                <tr>
                  <th className="px-5 py-3.5">Attendee</th>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Tickets</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Booked At</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-secondary/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-foreground">{b.user?.name || 'User'}</p>
                      <p className="text-xs text-muted">{b.user?.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-foreground">{b.event?.name || 'Deleted Event'}</p>
                      <p className="text-xs font-mono text-muted">{b.event?.eventCode}</p>
                    </td>
                    <td className="px-5 py-4 text-foreground">{b.ticketQuantity}</td>
                    <td className="px-5 py-4 font-semibold text-foreground">
                      {formatCurrency(b.totalPrice)}
                    </td>
                    <td className="px-5 py-4 text-xs text-muted">
                      {formatEventDate(b.bookingDate || b.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge variant={b.status}>
                        {b.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
