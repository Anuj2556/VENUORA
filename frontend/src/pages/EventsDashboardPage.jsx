import { useCallback, useEffect, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw, Sparkles, ArrowUpRight } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { toApiDateParam } from '../utils/formatters.js';
import EventCard from '../components/EventCard.jsx';
import CustomSelect from '../components/CustomSelect.jsx';
import CustomDateInput from '../components/CustomDateInput.jsx';

const CATEGORY_OPTIONS = [
  { value: '', label: 'All Categories' },
  { value: 'Concert', label: 'Concert' },
  { value: 'Conference', label: 'Conference' },
  { value: 'Workshop', label: 'Workshop' },
  { value: 'Entertainment', label: 'Entertainment' },
  { value: 'Sports', label: 'Sports' },
];

const INITIAL_FILTERS = {
  search: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  startDate: '',
  endDate: '',
};

export default function EventsDashboardPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (activeFilters.search.trim()) params.set('search', activeFilters.search.trim());
      if (activeFilters.category) params.set('category', activeFilters.category);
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
      if (activeFilters.endDate.trim()) {
        const apiEnd = toApiDateParam(activeFilters.endDate);
        if (apiEnd) params.set('endDate', apiEnd);
      }

      const queryString = params.toString();
      const data = await apiRequest(`/events${queryString ? `?${queryString}` : ''}`);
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

  function handleApplyFilters(e) {
    e.preventDefault();
    fetchEvents(filters);
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
    fetchEvents(INITIAL_FILTERS);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="relative isolate mx-auto max-w-5xl overflow-hidden rounded-[24px] bg-brand-navy-900 px-6 py-7 text-white shadow-lg sm:px-9 sm:py-8">
        <div aria-hidden="true" className="absolute -right-10 -top-12 h-48 w-48 rounded-full border-[24px] border-brand-coral-500/15" />
        <div aria-hidden="true" className="absolute bottom-0 right-20 h-32 w-32 rounded-full bg-brand-coral-500/10 blur-2xl" />
        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-brand-coral-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            GOOD PLANS START HERE
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            <span className="sr-only">Venuora </span>Make room for a night worth remembering<span className="text-brand-coral-400">.</span>
          </h1>
          <p className="mt-3 max-w-xl text-base text-white/70 sm:text-lg">
            Find your next concert, comedy night, or creative escape. Pick a plan and we will save you a seat.
          </p>
          <a href="#event-list" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-coral-400 px-5 text-sm font-semibold text-brand-navy-900 transition hover:bg-brand-coral-300">
            Explore what&apos;s on <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <form
        onSubmit={handleApplyFilters}
        className="mt-8 rounded-2xl border border-brand-navy-200 bg-white p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label htmlFor="search" className="block text-xs font-semibold uppercase text-brand-navy-500">
              Search
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brand-navy-400" />
              <input
                id="search"
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Search by event name or venue"
                className="w-full rounded-xl border border-brand-navy-200 py-2 pl-9 pr-3 text-sm transition focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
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
            <label
              htmlFor="minPrice"
              className="block text-xs font-semibold uppercase text-brand-navy-500"
            >
              Min Price (INR)
            </label>
            <input
              id="minPrice"
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              placeholder="0"
              className="mt-1 w-full rounded-xl border border-brand-navy-200 px-3 py-2 text-sm transition focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="maxPrice"
              className="block text-xs font-semibold uppercase text-brand-navy-500"
            >
              Max Price (INR)
            </label>
            <input
              id="maxPrice"
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              placeholder="5000"
              className="mt-1 w-full rounded-xl border border-brand-navy-200 px-3 py-2 text-sm transition focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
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
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-navy-200 px-4 py-2 text-sm font-medium text-brand-navy-700 hover:bg-brand-navy-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-coral-500 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-coral-600"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Apply Filters
          </button>
        </div>
      </form>

      <section id="event-list" className="mt-8">
        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl border border-brand-navy-200 bg-white p-6"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-brand-coral-200 bg-brand-coral-50 p-6 text-center text-brand-coral-700"
          >
            <p className="font-medium">{error}</p>
            <button
              type="button"
              onClick={() => fetchEvents(filters)}
              className="mt-3 rounded-xl bg-brand-coral-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-coral-700"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="rounded-2xl border border-dashed border-brand-navy-200 bg-white p-12 text-center">
            <h3 className="text-lg font-semibold text-brand-navy-900">No upcoming events found</h3>
            <p className="mt-1 text-sm text-brand-navy-600">
              Try clearing your search or adjusting price and category filters.
            </p>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((eventItem) => (
              <EventCard key={eventItem._id} event={eventItem} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

