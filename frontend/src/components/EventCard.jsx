import { CalendarDays, MapPin, Ticket, Music2, Trophy, Presentation, PartyPopper, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency, formatEventDate } from '../utils/formatters.js';
import StatusBadge from './StatusBadge.jsx';

const CATEGORY_ART = {
  concert: { icon: Music2, tone: 'bg-[#eed3c7]', ink: 'text-[#7c3d2d]', label: 'LIVE MUSIC' },
  sports: { icon: Trophy, tone: 'bg-[#eee1bd]', ink: 'text-[#6c5527]', label: 'GAME DAY' },
  workshop: { icon: Sparkles, tone: 'bg-[#dce4d5]', ink: 'text-[#40543b]', label: 'MAKE SOMETHING' },
  conference: { icon: Presentation, tone: 'bg-[#e7ded2]', ink: 'text-[#554537]', label: 'IDEAS & PEOPLE' },
  entertainment: { icon: PartyPopper, tone: 'bg-[#f1ddd0]', ink: 'text-[#784c35]', label: 'A NIGHT OUT' },
};

export default function EventCard({ event }) {
  const isSoldOut = event.availableSeats === 0;
  const art = CATEGORY_ART[event.category?.toLowerCase()] || CATEGORY_ART.entertainment;
  const CategoryIcon = art.icon;

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-brand-navy-200 bg-white transition duration-200 hover:-translate-y-1">
      <div className={`relative flex min-h-40 items-end overflow-hidden ${art.tone} p-5`}>
        <div aria-hidden="true" className="absolute -right-4 -top-12 h-40 w-40 rounded-full border-[22px] border-white/25" />
        <div aria-hidden="true" className="absolute right-10 top-7 h-16 w-16 rounded-full border border-white/30" />
        <CategoryIcon className={`absolute right-8 top-8 h-12 w-12 ${art.ink} opacity-80 transition duration-300 group-hover:rotate-[-8deg] group-hover:scale-110`} strokeWidth={1.4} aria-hidden="true" />
        <div className="relative flex w-full items-end justify-between gap-3">
          <span className={`inline-flex items-center rounded-full bg-white/70 px-3 py-1 text-[10px] font-bold tracking-[.14em] ${art.ink}`}>{art.label}</span>
          <span className="rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-mono font-semibold text-brand-navy-700">{event.eventCode}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-coral-700">{event.category}</span>
            <h2 className="mt-1.5 line-clamp-2 text-xl font-bold leading-snug tracking-tight text-brand-navy-900">{event.name}</h2>
          </div>
          <StatusBadge variant={isSoldOut ? 'soldout' : 'available'}>
            {isSoldOut ? 'Sold Out' : `${event.availableSeats} left`}
          </StatusBadge>
        </div>

        <div className="mt-4 space-y-2 text-sm text-brand-navy-600">
          <p className="flex items-center gap-2.5"><CalendarDays className="h-4 w-4 shrink-0 text-brand-coral-600" aria-hidden="true" /><span>{formatEventDate(event.date)}</span></p>
          <p className="flex items-center gap-2.5"><MapPin className="h-4 w-4 shrink-0 text-brand-coral-600" aria-hidden="true" /><span className="truncate">{event.venue}</span></p>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-brand-navy-100 pt-5">
          <div><p className="text-xs text-brand-navy-500">Tickets from</p><p className="mt-0.5 text-xl font-bold tracking-tight text-brand-navy-900">{formatCurrency(event.ticketPrice)}</p></div>
          <Link to={`/events/${event._id}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-coral-600">
            <Ticket className="h-4 w-4" aria-hidden="true" /> Discover
          </Link>
        </div>
      </div>
    </article>
  );
}

