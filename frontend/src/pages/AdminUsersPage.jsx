import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { getAdminUsersApi } from '../api/adminApi.js';
import { formatEventDate } from '../utils/formatters.js';
import AdminNav from '../components/AdminNav.jsx';
import CustomSelect from '../components/CustomSelect.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import NotFoundPage from './NotFoundPage.jsx';

const ROLE_OPTIONS = [
  { value: '', label: 'All Roles' },
  { value: 'user', label: 'Attendee (user)' },
  { value: 'admin', label: 'Administrator (admin)' },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = useCallback(async (q, r) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('search', q.trim());
      if (r) params.set('role', r);
      const data = await getAdminUsersApi(params.toString());
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers('', '');
  }, [fetchUsers]);

  function handleFilter(e) {
    e.preventDefault();
    fetchUsers(search, role);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Registered Users</h1>
        <p className="mt-1 text-sm text-muted">
          View attendee and administrator accounts registered on Venuora.
        </p>
      </div>

      <AdminNav />

      <form
        onSubmit={handleFilter}
        className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:grid-cols-4"
      >
        <div className="sm:col-span-2">
          <label htmlFor="admin-user-search" className="block text-xs font-semibold uppercase text-muted">
            Search Users
          </label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
            <input
              id="admin-user-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email"
              className="w-full rounded-xl border border-border bg-card py-2 pl-9 pr-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <CustomSelect
            id="user-role"
            label="Role"
            value={role}
            onChange={(val) => {
              setRole(val);
              fetchUsers(search, val);
            }}
            options={ROLE_OPTIONS}
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Search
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
          <div className="p-10 text-center text-muted">Loading users...</div>
        ) : error ? (
          <div className="p-4">
            <NotFoundPage
              compact
              code="404"
              title="Unable to Fetch Users"
              message={error}
              onRetry={() => fetchUsers(search, role)}
            />
          </div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-muted">No users matched your search.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead className="bg-secondary text-left text-xs font-semibold uppercase text-muted">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Bookings</th>
                  <th className="px-5 py-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-secondary/40">
                    <td className="px-5 py-4 font-semibold text-foreground">{u.name}</td>
                    <td className="px-5 py-4 text-muted">{u.email}</td>
                    <td className="px-5 py-4">
                      <StatusBadge variant={u.role === 'admin' ? 'available' : 'confirmed'}>
                        <span className="capitalize">{u.role}</span>
                      </StatusBadge>
                    </td>
                    <td className="px-5 py-4 font-semibold text-foreground">{u.bookingCount}</td>
                    <td className="px-5 py-4 text-xs text-muted">
                      {u.createdAt ? formatEventDate(u.createdAt) : '—'}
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
