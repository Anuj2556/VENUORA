import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { formatDisplayDateTime, parseDisplayDate } from '../utils/formatters.js';
import CustomSelect from '../components/CustomSelect.jsx';
import CustomDateInput from '../components/CustomDateInput.jsx';

const CATEGORY_OPTIONS = [
  { value: 'Concert', label: 'Concert' },
  { value: 'Conference', label: 'Conference' },
  { value: 'Workshop', label: 'Workshop' },
  { value: 'Entertainment', label: 'Entertainment' },
  { value: 'Sports', label: 'Sports' },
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

  useEffect(() => {
    if (!isEditing) return undefined;
    let active = true;

    async function loadEvent() {
      setLoading(true);
      try {
        const data = await apiRequest(`/events/${id}`);
        if (active && data.event) {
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
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvent();
    return () => {
      active = false;
    };
  }, [id, isEditing]);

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
      await apiRequest(isEditing ? `/events/${id}` : '/events', {
        method: isEditing ? 'PUT' : 'POST',
        body: payload,
      });
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center text-slate-500">
        Loading event details...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Admin Dashboard
      </Link>

      <div className="mt-6 rounded-2xl border border-brand-navy-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-coral-50 text-brand-coral-700"><CalendarDays className="h-6 w-6" aria-hidden="true" /></span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-brand-coral-700">{isEditing ? 'Event editor' : 'Event setup'}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-brand-navy">{isEditing ? 'Edit Event' : 'Create New Event'}</h1>
            <p className="mt-1 text-sm text-brand-navy-600">{isEditing ? 'Update the event details and ticket information.' : 'Add the details guests need to find and book your event.'}</p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="mt-7 space-y-6">
          <section className="space-y-4">
            <div className="border-b border-brand-navy-100 pb-2"><h2 className="text-sm font-bold uppercase tracking-wide text-brand-navy-700">Event details</h2><p className="mt-0.5 text-xs text-brand-navy-500">Name your event and choose where it belongs.</p></div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="eventCode" className="block text-sm font-medium text-slate-700">
                Event Code
              </label>
              <input
                id="eventCode"
                type="text"
                value={form.eventCode}
                onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                placeholder="EVT-2026-01"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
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
                labelClassName="block text-sm font-medium text-slate-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">
              Event Name
            </label>
            <input
              id="name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Venuora Tech Summit 2026"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
            />
          </div>

          <div>
            <label htmlFor="venue" className="block text-sm font-medium text-slate-700">
              Venue
            </label>
            <input
              id="venue"
              type="text"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="Bengaluru Convention Center"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
            />
          </div>

          </section>

          <section className="space-y-4">
          <div className="border-b border-brand-navy-100 pb-2"><h2 className="text-sm font-bold uppercase tracking-wide text-brand-navy-700">Schedule and tickets</h2><p className="mt-0.5 text-xs text-brand-navy-500">Set when it happens, the ticket price, and the initial capacity.</p></div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <CustomDateInput
                id="date"
                label="Date & Time"
                includeTime
                value={form.date}
                onChange={(val) => setForm({ ...form, date: val })}
                labelClassName="block text-sm font-medium text-slate-700"
              />
            </div>

            <div>
              <label htmlFor="ticketPrice" className="block text-sm font-medium text-slate-700">
                Ticket Price (INR)
              </label>
              <input
                id="ticketPrice"
                type="number"
                min="0"
                value={form.ticketPrice}
                onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
                placeholder="999"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
              />
            </div>

            <div>
              <label htmlFor="totalSeats" className="block text-sm font-medium text-slate-700">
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
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20 disabled:bg-slate-100"
              />
            </div>
          </div>

          </section>

          <section className="space-y-4">
            <div className="border-b border-brand-navy-100 pb-2"><h2 className="text-sm font-bold uppercase tracking-wide text-brand-navy-700">Event description</h2><p className="mt-0.5 text-xs text-brand-navy-500">Share highlights, speakers, or entry details.</p></div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700">
              Description (optional)
            </label>
            <textarea
              id="description"
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Highlights, speakers, or entry guidelines..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
            />
          </div>

          </section>

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-brand-navy-100 pt-5 sm:flex-row">
            <Link
              to="/admin"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-brand-navy-200 px-5 py-2.5 text-sm font-semibold text-brand-navy-700 hover:bg-brand-navy-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand-coral-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-coral-700 disabled:opacity-60"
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
