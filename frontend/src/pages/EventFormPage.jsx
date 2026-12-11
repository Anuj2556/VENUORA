import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import CustomSelect from '../components/CustomSelect.jsx';
import CustomDateInput from '../components/CustomDateInput.jsx';

const CATEGORY_OPTIONS = [
  { value: 'Concert', label: 'Concert' },
  { value: 'Conference', label: 'Conference' },
  { value: 'Workshop', label: 'Workshop' },
  { value: 'Entertainment', label: 'Entertainment' },
  { value: 'Sports', label: 'Sports' },
];

function toDateTimeLocalString(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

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
            date: toDateTimeLocalString(data.event.date),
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

    const parsedDate = new Date(form.date.trim());
    if (Number.isNaN(parsedDate.getTime())) {
      setError('Please enter a valid date and time (e.g. 2026-12-28T18:00).');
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
      date: parsedDate.toISOString(),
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
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Admin Dashboard
      </Link>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-brand-navy">
          {isEditing ? 'Edit Event' : 'Create New Event'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isEditing
            ? 'Update event schedule, venue, or pricing. Use Add Seats on the dashboard to increase capacity.'
            : 'Publish an upcoming event with pricing and initial seat capacity.'}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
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

          <div className="flex justify-end gap-3 pt-2">
            <Link
              to="/admin"
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-brand-coral-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-coral-600 disabled:opacity-60"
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
