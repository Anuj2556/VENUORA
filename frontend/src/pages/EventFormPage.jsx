import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createEventApi, getEventByIdApi, updateEventApi } from '../api/eventsApi.js';
import { formatDisplayDateTime, parseDisplayDate } from '../utils/formatters.js';
import CustomSelect from '../components/CustomSelect.jsx';
import CustomDateInput from '../components/CustomDateInput.jsx';
import NotFoundPage from './NotFoundPage.jsx';

const CATEGORY_OPTIONS = [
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

export default function EventFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    eventCode: '',
    name: '',
    description: '',
    venue: '',
    category: '',
    date: '',
    ticketPrice: '',
    totalSeats: '',
  });
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState(null);

  const loadEvent = useCallback(async () => {
    if (!isEditing) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getEventByIdApi(id);
      if (data.event) {
        setForm({
          eventCode: data.event.eventCode || '',
          name: data.event.name || '',
          description: data.event.description || '',
          venue: data.event.venue || '',
          category: data.event.category || '',
          date: formatDisplayDateTime(data.event.date),
          ticketPrice: String(data.event.ticketPrice ?? ''),
          totalSeats: String(data.event.totalSeats ?? ''),
        });
      } else {
        setLoadError({ status: 404, message: 'Event not found.' });
      }
    } catch (err) {
      setLoadError({ status: err.status ?? 0, message: err.message });
    } finally {
      setLoading(false);
    }
  }, [id, isEditing]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (
      !form.eventCode.trim() ||
      !form.name.trim() ||
      !form.venue.trim() ||
      !form.category ||
      !form.date.trim() ||
      form.ticketPrice === '' ||
      (!isEditing && form.totalSeats === '')
    ) {
      setError('Please fill in all required event details.');
      return;
    }

    const parsedDateResult = parseDisplayDate(form.date.trim());
    if (!parsedDateResult) {
      setError('Please enter a valid date and time (e.g. 28/12/2026 06:00 PM).');
      return;
    }

    if (!isEditing && parsedDateResult.dateObj <= new Date()) {
      setError('Event date & time must be in the future so users can book tickets.');
      return;
    }

    const parsedPrice = Number(form.ticketPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Ticket price must be 0 or higher.');
      return;
    }

    const payload = {
      eventCode: form.eventCode.trim().toUpperCase(),
      name: form.name.trim(),
      description: form.description.trim(),
      venue: form.venue.trim(),
      category: form.category,
      date: parsedDateResult.dateObj.toISOString(),
      ticketPrice: parsedPrice,
    };

    if (!isEditing) {
      const parsedSeats = Number(form.totalSeats);
      if (!Number.isInteger(parsedSeats) || parsedSeats < 1) {
        setError('Total seats must be a whole number of at least 1.');
        return;
      }
      payload.totalSeats = parsedSeats;
    }

    setSubmitting(true);
    try {
      if (isEditing) {
        await updateEventApi(id, payload);
      } else {
        await createEventApi(payload);
      }
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center text-muted">
        Loading event details...
      </div>
    );
  }

  if (isEditing && loadError) {
    return (
      <NotFoundPage
        code="404"
        title={loadError.status === 404 ? 'Event Not Found' : 'Unable to Fetch Event'}
        message={loadError.message}
        onRetry={loadEvent}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Admin Dashboard
      </Link>

      <div className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-brand sm:p-8">
        <h1 className="font-display text-2xl font-bold text-foreground">
          {isEditing ? 'Edit Event' : 'Create New Event'}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {isEditing
            ? 'Update event schedule, venue, or pricing. Use Add Seats on the dashboard to increase capacity.'
            : 'Publish an upcoming event with pricing and initial seat capacity.'}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300"
          >
            {error}
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="eventCode" className="block text-sm font-medium text-foreground">
                Event Code
              </label>
              <input
                id="eventCode"
                type="text"
                value={form.eventCode}
                onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                placeholder="EVT-2026-01"
                className="mt-1.5 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm uppercase text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </div>

            <div>
              <CustomSelect
                id="category"
                label="Category"
                value={form.category}
                onChange={(val) => setForm({ ...form, category: val })}
                options={CATEGORY_OPTIONS}
                placeholder="Select category"
                labelClassName="block text-sm font-medium text-foreground"
              />
            </div>
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-foreground">
              Event Name
            </label>
            <input
              id="name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Venuora Acoustic Courtyard"
              className="mt-1.5 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          <div>
            <label htmlFor="venue" className="block text-sm font-medium text-foreground">
              Venue & City
            </label>
            <input
              id="venue"
              type="text"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="Phoenix Courtyard, Mumbai"
              className="mt-1.5 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <CustomDateInput
                id="date"
                label="Date & Time"
                includeTime
                value={form.date}
                onChange={(val) => setForm({ ...form, date: val })}
                labelClassName="block text-sm font-medium text-foreground"
              />
            </div>

            <div>
              <label htmlFor="ticketPrice" className="block text-sm font-medium text-foreground">
                Ticket Price (INR)
              </label>
              <input
                id="ticketPrice"
                type="number"
                min="0"
                value={form.ticketPrice}
                onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
                placeholder="999"
                className="mt-1.5 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </div>

            <div>
              <label htmlFor="totalSeats" className="block text-sm font-medium text-foreground">
                Total Seats
              </label>
              <input
                id="totalSeats"
                type="number"
                min="1"
                step="1"
                disabled={isEditing}
                value={form.totalSeats}
                onChange={(e) => setForm({ ...form, totalSeats: e.target.value })}
                placeholder="100"
                className="mt-1.5 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:bg-secondary"
              />
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-foreground">
              Description (optional)
            </label>
            <textarea
              id="description"
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Highlights, lineup, or entry guidelines..."
              className="mt-1.5 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link
              to="/admin"
              className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-60"
            >
              {submitting
                ? isEditing
                  ? 'Saving...'
                  : 'Creating...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
