import { Calendar, Heart, MapPin, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toEventViewModel } from '../api/eventAdapter.js';
import StatusBadge from './StatusBadge.jsx';

export default function EventCard({
  event,
  isSaved = false,
  onToggleSave,
  showSaveButton = true,
  className = '',
}) {
  const vm = toEventViewModel(event);

  return (
    <article
      className={`group flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card shadow-brand transition duration-200 hover:-translate-y-0.5 ${className}`}
    >
      <div>
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
          <img
            src={vm.image}
            alt={`${vm.name} (${vm.category})`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <span className="rounded-full border border-border/80 bg-card/95 px-3 py-1 text-xs font-semibold text-foreground shadow-md backdrop-blur-md">
              {vm.category}
            </span>
            {showSaveButton && onToggleSave && (
              <button
                type="button"
                aria-label={isSaved ? `Remove ${vm.name} from saved events` : `Save ${vm.name}`}
                aria-pressed={isSaved}
                onClick={(e) => {
                  e.preventDefault();
                  onToggleSave(vm._id);
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition ${
                  isSaved
                    ? 'border-primary bg-primary text-white'
                    : 'border-border/80 bg-card/95 text-foreground hover:bg-card'
                }`}
              >
                <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
          <span className="absolute bottom-3 left-3 rounded-lg border border-white/15 bg-neutral-950/85 px-2.5 py-0.5 font-mono text-[11px] font-medium text-white shadow-md backdrop-blur-md">
            {vm.eventCode}
          </span>
        </div>

        <div className="p-5 pb-0">
          <h2 className="font-display text-lg font-bold tracking-tight text-foreground line-clamp-2">
            {vm.name}
          </h2>

          <div className="mt-3 space-y-1.5 text-sm text-muted">
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-primary" />
              <span>{vm.formattedDate}</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate">{vm.venue}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 pt-4">
        <div className="flex items-center justify-between border-t border-border pt-4">
          <div>
            <p className="text-xs text-muted">Ticket Price</p>
            <p className="font-display text-lg font-bold text-foreground">{vm.formattedPrice}</p>
          </div>

          <StatusBadge variant={vm.isSoldOut ? 'soldout' : 'available'}>
            {vm.isSoldOut ? 'Sold Out' : `${vm.availableSeats} seats left`}
          </StatusBadge>
        </div>

        <Link
          to={`/events/${vm._id}`}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background transition hover:bg-primary hover:text-white"
        >
          <Ticket className="h-4 w-4" />
          View & Book
        </Link>
      </div>
    </article>
  );
}
