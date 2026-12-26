import { NavLink } from 'react-router-dom';
import { BarChart3, CalendarDays, LayoutDashboard, Ticket, Users } from 'lucide-react';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Overview', Icon: LayoutDashboard, end: true },
  { to: '/admin/events', label: 'Events', Icon: CalendarDays },
  { to: '/admin/bookings', label: 'Bookings', Icon: Ticket },
  { to: '/admin/users', label: 'Users', Icon: Users },
  { to: '/admin/analytics', label: 'Analytics', Icon: BarChart3 },
];

export default function AdminNav() {
  return (
    <nav
      aria-label="Admin navigation"
      className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm"
    >
      {ADMIN_LINKS.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
              isActive
                ? 'bg-primary text-white shadow-sm'
                : 'text-muted hover:bg-secondary hover:text-foreground'
            }`
          }
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
