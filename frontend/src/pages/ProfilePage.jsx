import { Mail, ShieldCheck, Ticket, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { formatEventDate } from '../utils/formatters.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function ProfilePage() {
  const { user, isAdmin } = useAuth();

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-brand-navy-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-navy text-brand-coral-500 shadow-sm">
            <User className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-brand-navy">{user.name}</h1>
              <StatusBadge variant="available">
                <span className="capitalize">{user.role}</span>
              </StatusBadge>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-brand-navy-600">
              <Mail className="h-4 w-4 text-brand-coral-500" />
              {user.email}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-brand-navy-100 pt-5 text-sm text-brand-navy-600">
          <p>
            <span className="font-semibold text-brand-navy">Account Role:</span>{' '}
            <span className="capitalize">{user.role}</span>
          </p>
          {user.createdAt && (
            <p className="mt-1.5">
              <span className="font-semibold text-brand-navy">Member Since:</span>{' '}
              {formatEventDate(user.createdAt)}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {!isAdmin && (
            <Link
              to="/my-bookings"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-coral-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-coral-600"
            >
              <Ticket className="h-4 w-4" />
              View My Bookings
            </Link>
          )}
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-brand-navy-200 px-4 py-2.5 text-sm font-medium text-brand-navy-700 hover:bg-brand-navy-50"
          >
            Browse Events
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-brand-coral-200 bg-brand-coral-50 px-4 py-2.5 text-sm font-semibold text-brand-coral-700 hover:bg-brand-coral-100"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
