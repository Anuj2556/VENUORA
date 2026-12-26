import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  Heart,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { listEventsApi } from '../api/eventsApi.js';
import { getSavedEventsApi, saveEventApi, unsaveEventApi } from '../api/usersApi.js';
import { toEventViewModel } from '../api/eventAdapter.js';
import { useAuth } from '../context/AuthContext.jsx';
import EventCard from '../components/EventCard.jsx';
import AutoScroll from '../components/AutoScroll.jsx';
import CustomSelect from '../components/CustomSelect.jsx';
import CustomDateInput from '../components/CustomDateInput.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import { toApiDateParam } from '../utils/formatters.js';

const CATEGORY_PILLS = ['All', 'Music', 'Comedy', 'Sports', 'Workshops', 'Nightlife', 'Theatre', 'Conference'];

const CATEGORY_OPTIONS = [
  { value: '', label: 'All Categories' },
  { value: 'Music', label: 'Music' },
  { value: 'Comedy', label: 'Comedy' },
  { value: 'Sports', label: 'Sports' },
  { value: 'Workshops', label: 'Workshops' },
  { value: 'Nightlife', label: 'Nightlife' },
  { value: 'Theatre', label: 'Theatre' },
  { value: 'Conference', label: 'Conference' },
  { value: 'Concert', label: 'Concert' },
  { value: 'Workshop', label: 'Workshop' },
];

const CITY_OPTIONS = [
  { value: '', label: 'All cities' },
  { value: 'Mumbai', label: 'Mumbai' },
  { value: 'Bengaluru', label: 'Bengaluru' },
  { value: 'Delhi', label: 'Delhi' },
  { value: 'Pune', label: 'Pune' },
  { value: 'Hyderabad', label: 'Hyderabad' },
  { value: 'Chennai', label: 'Chennai' },
  { value: 'Kolkata', label: 'Kolkata' },
  { value: 'Ahmedabad', label: 'Ahmedabad' },
];

const SORT_OPTIONS = [
  { value: 'date', label: 'Soonest Date' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'seats', label: 'Most Seats Available' },
];

const INITIAL_FILTERS = {
  search: '',
  category: '',
  venue: '',
  minPrice: '',
  maxPrice: '',
  startDate: '',
};

export default function EventsDashboardPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('date');
  const [events, setEvents] = useState([]);
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (activeFilters.search.trim()) params.set('search', activeFilters.search.trim());
      if (activeFilters.category) params.set('category', activeFilters.category);
      if (activeFilters.venue) params.set('venue', activeFilters.venue);
      if (activeFilters.minPrice !== '') params.set('minPrice', activeFilters.minPrice);
      if (activeFilters.maxPrice !== '') params.set('maxPrice', activeFilters.maxPrice);
      if (activeFilters.startDate.trim()) {
        const apiStart = toApiDateParam(activeFilters.startDate);
        if (!apiStart) {
          setError('Please enter From Date in DD/MM/YYYY format.');
          setLoading(false);
          return;
        }
        params.set('startDate', apiStart);
      }

      const data = await listEventsApi(params.toString());
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents(INITIAL_FILTERS);
  }, [fetchEvents]);

  useEffect(() => {
    if (!isAuthenticated || isAdmin) {
      setSavedIds(new Set());
      return;
    }
    let active = true;
    getSavedEventsApi()
      .then((data) => {
        if (active) {
          setSavedIds(new Set((data.savedEvents || []).map((ev) => ev._id)));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin]);

  async function handleToggleSave(eventId) {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    const alreadySaved = savedIds.has(eventId);
    try {
      const data = alreadySaved ? await unsaveEventApi(eventId) : await saveEventApi(eventId);
      setSavedIds(new Set((data.savedEvents || []).map((ev) => ev._id)));
    } catch (err) {
      setError(err.message);
    }
  }

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    if (sortBy === 'price-asc') {
      copy.sort((a, b) => a.ticketPrice - b.ticketPrice);
    } else if (sortBy === 'price-desc') {
      copy.sort((a, b) => b.ticketPrice - a.ticketPrice);
    } else if (sortBy === 'seats') {
      copy.sort((a, b) => b.availableSeats - a.availableSeats);
    } else {
      copy.sort((a, b) => new Date(a.date) - new Date(b.date));
    }
    return copy;
  }, [events, sortBy]);

  const featuredEvent = useMemo(
    () => (sortedEvents.length > 0 ? toEventViewModel(sortedEvents[0]) : null),
    [sortedEvents],
  );

  function handleApplyFilters(e) {
    e.preventDefault();
    fetchEvents(filters);
  }

  function handleCategoryPill(pill) {
    const nextCat = pill === 'All' ? '' : pill;
    const nextFilters = { ...filters, category: nextCat };
    setFilters(nextFilters);
    fetchEvents(nextFilters);
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
    setSortBy('date');
    fetchEvents(INITIAL_FILTERS);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      {/* Editorial Hero + Featured Event */}
      <section className="relative overflow-hidden rounded-[28px] border border-border bg-card shadow-brand">
        <div className="grid grid-cols-1 items-center lg:grid-cols-12">
          <div className="p-7 sm:p-10 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              CURATED LIVE EXPERIENCES
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl">
              <span className="sr-only">Venuora </span>Make room for a night worth remembering
              <span className="text-primary">.</span>
            </h1>
            <p className="mt-3 max-w-xl text-base text-muted sm:text-lg">
              Discover concerts, stand-up comedy, sports nights, workshops, and theatre across
              India — with instant atomic seat reservations.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#event-list"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
              >
                Explore Events
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              {featuredEvent && (
                <Link
                  to={`/events/${featuredEvent._id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-secondary px-5 text-sm font-semibold text-foreground transition hover:border-primary/40"
                >
                  Featured: {featuredEvent.name}
                </Link>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-6 lg:col-span-5">
            {featuredEvent ? (
              <Link
                to={`/events/${featuredEvent._id}`}
                className="group block overflow-hidden rounded-3xl border border-border bg-secondary"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={featuredEvent.image}
                    alt={featuredEvent.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-neutral-950/85 px-3 py-1 text-xs font-semibold text-white shadow-md backdrop-blur-md">
                    Featured · {featuredEvent.category}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-foreground truncate">
                      {featuredEvent.name}
                    </h2>
                    <span className="font-display text-sm font-bold text-primary">
                      {featuredEvent.formattedPrice}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-primary" />
                      {featuredEvent.formattedDate}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {featuredEvent.venue}
                    </span>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border">
                <img
                  src="/images/music.jpg"
                  alt="Live concert courtyard"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORY_PILLS.map((pill) => {
          const active =
            (pill === 'All' && !filters.category) ||
            filters.category.toLowerCase() === pill.toLowerCase();
          return (
            <button
              key={pill}
              type="button"
              onClick={() => handleCategoryPill(pill)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-primary text-white shadow-sm'
                  : 'border border-border bg-card text-muted hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {pill}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Panel */}
      <form
        onSubmit={handleApplyFilters}
        className="rounded-3xl border border-border bg-card p-5 shadow-brand"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-7">
          <div className="lg:col-span-2">
            <label htmlFor="search" className="block text-xs font-semibold uppercase text-muted">
              Search
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
              <input
                id="search"
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Search by event name or venue"
                className="w-full rounded-xl border border-border bg-card py-2 pl-9 pr-3 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </div>
          </div>

          <div>
            <CustomSelect
              id="category"
              label="Category"
              value={filters.category}
              onChange={(val) => setFilters({ ...filters, category: val })}
              options={CATEGORY_OPTIONS}
              placeholder="All Categories"
            />
          </div>

          <div>
            <CustomSelect
              id="city"
              label="City"
              value={filters.venue}
              onChange={(val) => setFilters({ ...filters, venue: val })}
              options={CITY_OPTIONS}
              placeholder="All cities"
            />
          </div>

          <div>
            <label htmlFor="minPrice" className="block text-xs font-semibold uppercase text-muted">
              Min Price
            </label>
            <input
              id="minPrice"
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              placeholder="0"
              className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          <div>
            <CustomDateInput
              id="startDate"
              label="From Date"
              value={filters.startDate}
              onChange={(val) => setFilters({ ...filters, startDate: val })}
            />
          </div>

          <div>
            <CustomSelect
              id="sort"
              label="Sort By"
              value={sortBy}
              onChange={setSortBy}
              options={SORT_OPTIONS}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Apply Filters
          </button>
        </div>
      </form>

      {/* Auto-Rotating Spotlight Banner Carousel */}
      {!loading && !error && sortedEvents.length > 1 && (
        <AutoScroll
          title="Spotlight Banner Carousel"
          subtitle="Rotates automatically across featured events — pauses for 5 seconds on interaction."
        >
          {sortedEvents.slice(0, 6).map((rawEvent) => {
            const ev = toEventViewModel(rawEvent);
            const saved = savedIds.has(ev._id);
            return (
              <article
                key={`banner-${ev._id}`}
                className="grid grid-cols-1 items-stretch lg:grid-cols-12"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-secondary lg:col-span-6 lg:aspect-auto lg:min-h-[320px]">
                  <img
                    src={ev.image}
                    alt={`${ev.name} banner`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-border/80 bg-card/95 px-3.5 py-1 text-xs font-semibold text-foreground shadow-md backdrop-blur-md">
                      {ev.category}
                    </span>
                    {!isAdmin && (
                      <button
                        type="button"
                        aria-label={saved ? `Remove ${ev.name} from saved events` : `Save ${ev.name}`}
                        aria-pressed={saved}
                        onClick={() => handleToggleSave(ev._id)}
                        className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition ${
                          saved
                            ? 'border-primary bg-primary text-white'
                            : 'border-border/80 bg-card/95 text-foreground hover:bg-card'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <StatusBadge variant={ev.isSoldOut ? 'soldout' : 'available'}>
                        {ev.isSoldOut ? 'Sold Out' : `${ev.availableSeats} seats left`}
                      </StatusBadge>
                      <span className="font-display text-sm font-bold text-primary">
                        {ev.formattedPrice}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                      {ev.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm text-muted">
                      {ev.description || ev.highlights.join(' · ')}
                    </p>

                    <div className="mt-4 space-y-2 text-sm text-muted">
                      <p className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 shrink-0 text-primary" />
                        <span>{ev.formattedDate}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-primary" />
                        <span>{ev.venue}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
                    <Link
                      to={`/events/${ev._id}`}
                      className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
                    >
                      <Ticket className="h-4 w-4" />
                      {ev.isSoldOut ? 'View Event' : 'Book Spotlight Seats'}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </AutoScroll>
      )}

      {/* Main Discovery Grid */}
      <section id="event-list" className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            All Upcoming Events
          </h2>
          {!loading && (
            <span className="text-sm text-muted">
              {sortedEvents.length} event{sortedEvents.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-3xl border border-border bg-card p-6"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <NotFoundPage
            compact
            code="404"
            title="Unable to Fetch Events"
            message={error}
            onRetry={() => fetchEvents(filters)}
          />
        )}

        {!loading && !error && sortedEvents.length === 0 && (
          <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
            <h3 className="font-display text-lg font-bold text-foreground">
              No upcoming events found
            </h3>
            <p className="mt-1 text-sm text-muted">
              Try clearing your search or adjusting city, price, and category filters.
            </p>
          </div>
        )}

        {!loading && !error && sortedEvents.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sortedEvents.map((eventItem) => (
              <EventCard
                key={eventItem._id}
                event={eventItem}
                isSaved={savedIds.has(eventItem._id)}
                onToggleSave={!isAdmin ? handleToggleSave : undefined}
                showSaveButton={!isAdmin}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
