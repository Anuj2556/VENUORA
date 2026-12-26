import { useEffect, useState } from 'react';
import { getAdminAnalyticsApi } from '../api/adminApi.js';
import { formatCurrency } from '../utils/formatters.js';
import AdminNav from '../components/AdminNav.jsx';

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadAnalytics() {
      setLoading(true);
      setError('');
      try {
        const data = await getAdminAnalyticsApi();
        if (active) setAnalytics(data.analytics);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAnalytics();
    return () => {
      active = false;
    };
  }, []);

  const occupancyRate =
    analytics && analytics.totalSeats > 0
      ? Math.round((analytics.bookedSeats / analytics.totalSeats) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Platform Analytics</h1>
        <p className="mt-1 text-sm text-muted">
          Live aggregated metrics across Venuora events, bookings, and seat utilization.
        </p>
      </div>

      <AdminNav />

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading || !analytics ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center text-muted">
          Loading analytics...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-brand">
              <p className="text-xs font-semibold uppercase text-muted">Confirmed Booking Value</p>
              <p className="mt-2 font-display text-3xl font-bold text-primary">
                {formatCurrency(analytics.totalConfirmedRevenue)}
              </p>
              <p className="mt-1 text-xs text-muted">
                {analytics.confirmedBookingsCount} confirmed · {analytics.cancelledBookingsCount}{' '}
                cancelled
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-brand">
              <p className="text-xs font-semibold uppercase text-muted">Tickets Sold</p>
              <p className="mt-2 font-display text-3xl font-bold text-foreground">
                {analytics.totalTicketsSold}
              </p>
              <p className="mt-1 text-xs text-muted">
                {occupancyRate}% of {analytics.totalSeats} total seats
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-brand">
              <p className="text-xs font-semibold uppercase text-muted">Active Events</p>
              <p className="mt-2 font-display text-3xl font-bold text-foreground">
                {analytics.upcomingEvents}
              </p>
              <p className="mt-1 text-xs text-muted">
                {analytics.totalEvents} total ({analytics.pastEvents} past)
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-brand">
              <p className="text-xs font-semibold uppercase text-muted">Registered Accounts</p>
              <p className="mt-2 font-display text-3xl font-bold text-foreground">
                {analytics.totalUsers}
              </p>
              <p className="mt-1 text-xs text-muted">{analytics.totalAdmins} admin(s)</p>
            </div>
          </div>

          <section className="rounded-3xl border border-border bg-card p-6 shadow-brand">
            <h2 className="font-display text-xl font-bold text-foreground">
              Category Capacity Breakdown
            </h2>
            {analytics.categoryBreakdown.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No event categories recorded yet.</p>
            ) : (
              <div className="mt-5 space-y-4">
                {analytics.categoryBreakdown.map((item) => {
                  const pct =
                    item.totalSeats > 0
                      ? Math.round((item.bookedSeats / item.totalSeats) * 100)
                      : 0;
                  return (
                    <div key={item.category} className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between text-sm">
                        <span className="font-semibold text-foreground">
                          {item.category}{' '}
                          <span className="text-xs font-normal text-muted">
                            ({item.eventCount} event{item.eventCount === 1 ? '' : 's'})
                          </span>
                        </span>
                        <span className="text-xs text-muted">
                          {item.bookedSeats} booked / {item.totalSeats} seats ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
