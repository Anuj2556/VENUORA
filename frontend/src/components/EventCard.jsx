import { Calendar, MapPin, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency, formatEventDate } from '../utils/formatters.js';
import StatusBadge from './StatusBadge.jsx';

export default function EventCard({ event }) {
  const isSoldOut = event.availableSeats === 0;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-brand-navy-200 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-brand-coral-50 px-2.5 py-1 text-xs font-semibold text-brand-coral-700">
            {event.category}
          </span>
          <span className="text-xs font-mono text-brand-navy-500">{event.eventCode}</span>
        </div>

        <h2 className="mt-3 text-lg font-bold text-brand-navy line-clamp-2">{event.name}</h2>

        <div className="mt-3 space-y-2 text-sm text-brand-navy-600">
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-brand-navy-400 shrink-0" />
            <span>{formatEventDate(event.date)}</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-navy-400 shrink-0" />
            <span>{event.venue}</span>
          </p>
        </div>
      </div>

      <div className="mt-6 border-t border-brand-navy-100 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-brand-navy-500">Ticket Price</p>
            <p className="text-lg font-bold text-brand-navy">{formatCurrency(event.ticketPrice)}</p>
          </div>

          <StatusBadge variant={isSoldOut ? 'soldout' : 'available'}>
            {isSoldOut ? 'Sold Out' : `${event.availableSeats} seats left`}
          </StatusBadge>
        </div>

        <Link
          to={`/events/${event._id}`}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-coral-500"
        >
          <Ticket className="h-4 w-4" />
          View & Book
        </Link>
      </div>
    </article>
  );
}
