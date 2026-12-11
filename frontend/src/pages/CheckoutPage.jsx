import { useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatEventDate, isEventPast } from '../utils/formatters.js';
import CustomSelect from '../components/CustomSelect.jsx';

const BANK_OPTIONS = [
  { value: 'HDFC', label: 'HDFC Bank' },
  { value: 'ICICI', label: 'ICICI Bank' },
  { value: 'SBI', label: 'State Bank of India' },
  { value: 'AXIS', label: 'Axis Bank' },
];

export default function CheckoutPage() {
  const { id } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { isAdmin } = useAuth();

  const initialEvent = location.state?.event || null;
  const rawQty = Number(location.state?.ticketQuantity ?? searchParams.get('qty') ?? 1);
  const ticketQuantity = Number.isInteger(rawQty) && rawQty >= 1 ? rawQty : 1;

  const [event, setEvent] = useState(initialEvent);
  const [loading, setLoading] = useState(!initialEvent);
  const [loadError, setLoadError] = useState('');

  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [bank, setBank] = useState('HDFC');

  const [payError, setPayError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (initialEvent) return undefined;
    let active = true;

    async function loadEvent() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await apiRequest(`/events/${id}`);
        if (active) {
          setEvent(data.event);
        }
      } catch (err) {
        if (active) setLoadError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvent();
    return () => {
      active = false;
    };
  }, [id, initialEvent]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-brand-navy-500">
        Loading checkout...
      </div>
    );
  }

  if (loadError || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-brand-coral-200 bg-brand-coral-50 p-6 text-center text-brand-coral-700">
          <p className="font-semibold">{loadError || 'Event not found.'}</p>
          <Link to="/" className="mt-4 inline-block text-sm font-medium underline">
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded-2xl border border-brand-coral-200 bg-brand-coral-50 p-6 text-center">
          <p className="font-semibold text-brand-navy">
            Admin accounts cannot book tickets. Please sign in with a user account.
          </p>
          <Link
            to="/admin"
            className="mt-4 inline-flex rounded-xl bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white"
          >
            Go to Admin Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-brand-navy">
            Payment Successful & Booking Confirmed!
          </h1>
          <p className="mt-2 text-sm text-brand-navy-600">
            Your tickets for <span className="font-semibold">{event.name}</span> are reserved.
          </p>

          <div className="mt-6 space-y-2 rounded-2xl bg-slate-50 p-4 text-left text-sm">
            <p className="flex justify-between">
              <span className="text-brand-navy-500">Booking ID</span>
              <span className="font-mono font-semibold text-brand-navy">{confirmedBooking._id}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-brand-navy-500">Tickets</span>
              <span className="font-semibold text-brand-navy">
                {confirmedBooking.ticketQuantity}
              </span>
            </p>
            <p className="flex justify-between">
              <span className="text-brand-navy-500">Total Paid</span>
              <span className="font-bold text-brand-navy">
                {formatCurrency(confirmedBooking.totalPrice)}
              </span>
            </p>
            <p className="flex justify-between">
              <span className="text-brand-navy-500">Status</span>
              <span className="font-semibold capitalize text-emerald-700">
                {confirmedBooking.status}
              </span>
            </p>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/my-bookings"
              className="rounded-xl bg-brand-coral-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-coral-600"
            >
              View My Bookings
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-brand-navy-200 px-5 py-2.5 text-sm font-medium text-brand-navy-700 hover:bg-slate-50"
            >
              Browse More Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const past = isEventPast(event.date);
  const totalAmount = ticketQuantity * event.ticketPrice;

  function validatePaymentInputs() {
    if (past) {
      return 'This event has already started and cannot be booked.';
    }
    if (ticketQuantity > event.availableSeats) {
      return `Only ${event.availableSeats} seat(s) available.`;
    }
    if (method === 'upi') {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        return 'Please enter a valid UPI ID (e.g. name@okaxis).';
      }
    } else if (method === 'card') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (!/^\d{16}$/.test(digits)) {
        return 'Please enter a valid 16-digit card number.';
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry.trim())) {
        return 'Please enter expiry in MM/YY format.';
      }
      if (!/^\d{3,4}$/.test(cvv.trim())) {
        return 'Please enter a valid 3 or 4 digit CVV.';
      }
    } else if (method === 'netbanking' && !bank) {
      return 'Please select a bank.';
    }
    return '';
  }

  async function handlePayAndConfirm(e) {
    e.preventDefault();
    setPayError('');

    const validationMessage = validatePaymentInputs();
    if (validationMessage) {
      setPayError(validationMessage);
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest(`/events/${event._id}/book`, {
        method: 'POST',
        body: { ticketQuantity },
      });
      setConfirmedBooking(data.booking);
    } catch (err) {
      setPayError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to={`/events/${event._id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-navy-600 hover:text-brand-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Event Details
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-2xl border border-brand-navy-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold text-brand-navy">Checkout — Mock Payment</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-coral-50 px-3 py-1 text-xs font-semibold text-brand-coral-700 ring-1 ring-brand-coral-500/20">
              <ShieldCheck className="h-3.5 w-3.5" />
              Demo Mode · No Real Charge
            </span>
          </div>
          <p className="mt-1.5 text-sm text-brand-navy-600">
            Choose a simulated payment method to complete your ticket booking.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              { key: 'upi', label: 'UPI', Icon: Smartphone },
              { key: 'card', label: 'Card', Icon: CreditCard },
              { key: 'netbanking', label: 'Net Banking', Icon: Building2 },
            ].map(({ key, label, Icon }) => {
              const active = method === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setMethod(key);
                    setPayError('');
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'border-brand-coral-500 bg-brand-coral-50 text-brand-coral-700 ring-2 ring-brand-coral-500/20'
                      : 'border-brand-navy-200 bg-white text-brand-navy-600 hover:border-brand-coral-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {payError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {payError}
            </div>
          )}

          <form onSubmit={handlePayAndConfirm} className="mt-6 space-y-5">
            {method === 'upi' && (
              <div>
                <label htmlFor="upiId" className="block text-sm font-medium text-brand-navy-700">
                  UPI ID
                </label>
                <input
                  id="upiId"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  className="mt-1.5 w-full rounded-xl border border-brand-navy-200 px-3.5 py-2.5 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
                />
              </div>
            )}

            {method === 'card' && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="cardNumber"
                    className="block text-sm font-medium text-brand-navy-700"
                  >
                    Card Number
                  </label>
                  <input
                    id="cardNumber"
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className="mt-1.5 w-full rounded-xl border border-brand-navy-200 px-3.5 py-2.5 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="expiry"
                      className="block text-sm font-medium text-brand-navy-700"
                    >
                      Expiry (MM/YY)
                    </label>
                    <input
                      id="expiry"
                      type="text"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      placeholder="12/29"
                      className="mt-1.5 w-full rounded-xl border border-brand-navy-200 px-3.5 py-2.5 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
                    />
                  </div>
                  <div>
                    <label htmlFor="cvv" className="block text-sm font-medium text-brand-navy-700">
                      CVV
                    </label>
                    <input
                      id="cvv"
                      type="password"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      placeholder="123"
                      className="mt-1.5 w-full rounded-xl border border-brand-navy-200 px-3.5 py-2.5 text-sm focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
                    />
                  </div>
                </div>
              </div>
            )}

            {method === 'netbanking' && (
              <div>
                <CustomSelect
                  id="bank"
                  label="Select Bank"
                  value={bank}
                  onChange={setBank}
                  options={BANK_OPTIONS}
                  labelClassName="block text-sm font-medium text-brand-navy-700"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-brand-coral-500 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-coral-600 disabled:opacity-60"
            >
              {submitting
                ? 'Processing Mock Payment...'
                : `Pay ${formatCurrency(totalAmount)} & Confirm Booking`}
            </button>
          </form>
        </section>

        <aside className="rounded-2xl border border-brand-navy-200 bg-white p-6 shadow-sm h-fit">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-navy-500">
            Order Summary
          </h2>
          <p className="mt-3 text-lg font-bold text-brand-navy">{event.name}</p>
          <p className="text-xs font-mono text-brand-navy-500">{event.eventCode}</p>
          <p className="mt-2 text-sm text-brand-navy-600">{formatEventDate(event.date)}</p>
          <p className="text-sm text-brand-navy-600">{event.venue}</p>

          <div className="mt-5 space-y-2 border-t border-brand-navy-100 pt-4 text-sm">
            <div className="flex justify-between text-brand-navy-600">
              <span>Price per ticket</span>
              <span>{formatCurrency(event.ticketPrice)}</span>
            </div>
            <div className="flex justify-between text-brand-navy-600">
              <span>Quantity</span>
              <span>{ticketQuantity}</span>
            </div>
            <div className="flex justify-between border-t border-brand-navy-100 pt-3 text-base font-bold text-brand-navy">
              <span>Total</span>
              <span data-testid="checkout-total">{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
