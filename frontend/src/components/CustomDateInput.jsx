import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { parseDisplayDate } from '../utils/formatters.js';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const HOURS_12 = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];
const PERIODS = ['AM', 'PM'];

function padTwo(num) {
  return String(num).padStart(2, '0');
}

/**
 * Auto-insert slashes for DD/MM/YYYY only when typing forward so backspace stays natural.
 */
function formatTypedDateInput(nextRaw, prevRaw, includeTime) {
  if (nextRaw.length <= prevRaw.length) {
    return nextRaw;
  }

  // Keep only date digits auto-slashing before any time portion
  if (!includeTime) {
    const digits = nextRaw.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) {
      return digits.length === 2 && !prevRaw.endsWith('/') ? `${digits}/` : digits;
    }
    if (digits.length <= 4) {
      const base = `${digits.slice(0, 2)}/${digits.slice(2)}`;
      return digits.length === 4 && !prevRaw.endsWith('/') ? `${base}/` : base;
    }
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  }

  // With time: auto-slash date part until a space appears
  if (!nextRaw.includes(' ')) {
    const digits = nextRaw.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) {
      return digits.length === 2 && !prevRaw.endsWith('/') ? `${digits}/` : digits;
    }
    if (digits.length <= 4) {
      const base = `${digits.slice(0, 2)}/${digits.slice(2)}`;
      return digits.length === 4 && !prevRaw.endsWith('/') ? `${base}/` : base;
    }
    const formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    return digits.length === 8 ? `${formatted} ` : formatted;
  }

  return nextRaw;
}

/**
 * Custom DD/MM/YYYY date input supporting optimized direct typing,
 * a round-edged themed calendar popup, and a 3-column 12-hour AM/PM time picker.
 */
export default function CustomDateInput({
  id,
  label,
  value,
  onChange,
  includeTime = false,
  placeholder,
  labelClassName = 'block text-xs font-semibold uppercase text-brand-navy-500',
}) {
  const [open, setOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const containerRef = useRef(null);

  const parsed = useMemo(() => parseDisplayDate(value), [value]);
  const initialDate = useMemo(() => {
    if (parsed) return new Date(parsed.year, parsed.month, 1);
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }, [parsed]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [hour12, setHour12] = useState(parsed?.hour12 || '06');
  const [minuteStr, setMinuteStr] = useState(parsed?.minuteStr || '00');
  const [period, setPeriod] = useState(parsed?.period || 'PM');

  useEffect(() => {
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      setHour12(parsed.hour12);
      setMinuteStr(parsed.minuteStr);
      setPeriod(parsed.period);
    }
  }, [parsed]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
        setTimeOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        setTimeOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  function formatOutput(year, month, day, hr, min, per) {
    const datePart = `${padTwo(day)}/${padTwo(month + 1)}/${year}`;
    return includeTime ? `${datePart} ${hr}:${min} ${per}` : datePart;
  }

  function handleSelectDay(day) {
    onChange(formatOutput(viewYear, viewMonth, day, hour12, minuteStr, period));
    if (!includeTime) {
      setOpen(false);
    }
  }

  function applyTimeParts(nextHr, nextMin, nextPeriod) {
    setHour12(nextHr);
    setMinuteStr(nextMin);
    setPeriod(nextPeriod);
    if (parsed) {
      onChange(formatOutput(parsed.year, parsed.month, parsed.day, nextHr, nextMin, nextPeriod));
    }
  }

  function goPrevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goNextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function selectToday() {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onChange(
      formatOutput(now.getFullYear(), now.getMonth(), now.getDate(), hour12, minuteStr, period),
    );
    if (!includeTime) {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label htmlFor={id} className={labelClassName}>
          {label}
        </label>
      )}

      <div className="relative mt-1">
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(formatTypedDateInput(e.target.value, value, includeTime))}
          placeholder={placeholder || (includeTime ? 'DD/MM/YYYY hh:mm AM/PM' : 'DD/MM/YYYY')}
          className="w-full rounded-xl border border-brand-navy-200 bg-white py-2 pl-3.5 pr-10 text-sm text-brand-navy transition focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
        />
        <button
          type="button"
          aria-label="Open calendar"
          onClick={() => {
            setOpen((prev) => {
              if (prev) setTimeOpen(false);
              return !prev;
            });
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-brand-coral-500 transition hover:bg-brand-coral-50 hover:shadow-[0_0_10px_rgba(255,114,94,0.35)]"
        >
          <Calendar className="h-4 w-4" />
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-label="Choose date"
          className="absolute left-0 z-40 mt-2 w-72 rounded-2xl border border-brand-coral-100 bg-white p-4 shadow-xl ring-1 ring-brand-navy/5"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              onClick={goPrevMonth}
              className="rounded-xl p-1.5 text-brand-navy-600 transition hover:bg-brand-coral-50 hover:text-brand-coral-700"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold text-brand-navy">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              aria-label="Next month"
              onClick={goNextMonth}
              className="rounded-xl p-1.5 text-brand-navy-600 transition hover:bg-brand-coral-50 hover:text-brand-coral-700"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-brand-navy-400">
            {WEEKDAYS.map((wd) => (
              <span key={wd} className="py-1">
                {wd}
              </span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
              <span key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, idx) => idx + 1).map((day) => {
              const isSelected =
                parsed &&
                parsed.year === viewYear &&
                parsed.month === viewMonth &&
                parsed.day === day;

              return (
                <button
                  key={day}
                  type="button"
                  aria-label={`${MONTHS[viewMonth]} ${day}, ${viewYear}`}
                  onClick={() => handleSelectDay(day)}
                  className={`h-8 w-8 mx-auto flex items-center justify-center rounded-xl text-xs font-medium transition-all duration-150 ${
                    isSelected
                      ? 'bg-brand-coral-500 font-bold text-white shadow-[0_0_14px_rgba(255,114,94,0.65)]'
                      : 'text-brand-navy-700 hover:bg-brand-coral-50 hover:text-brand-coral-700 hover:shadow-[0_0_12px_rgba(255,114,94,0.5)]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {includeTime && (
            <div className="mt-3 border-t border-brand-navy-100 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-navy-600">Time</span>
                <button
                  type="button"
                  aria-label="Select time"
                  aria-expanded={timeOpen}
                  onClick={() => setTimeOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border bg-white px-3 py-1.5 text-xs font-semibold text-brand-navy transition ${
                    timeOpen
                      ? 'border-brand-coral-500 ring-2 ring-brand-coral-500/20'
                      : 'border-brand-navy-200 hover:border-brand-coral-300'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5 text-brand-coral-500" />
                  <span>
                    {hour12}:{minuteStr} {period}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-brand-coral-500 transition-transform ${
                      timeOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>

              {timeOpen && (
                <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-2xl border border-brand-coral-100 bg-brand-navy-50/40 p-2.5">
                  <div>
                    <p className="mb-1.5 text-center text-[11px] font-semibold uppercase text-brand-navy-500">
                      Hour
                    </p>
                    <div className="flex max-h-36 flex-col gap-1 overflow-y-auto pr-0.5">
                      {HOURS_12.map((hr) => {
                        const isSelected = hour12 === hr;
                        return (
                          <button
                            key={hr}
                            type="button"
                            aria-label={`Hour ${hr}`}
                            onClick={() => applyTimeParts(hr, minuteStr, period)}
                            className={`rounded-lg py-1 text-xs font-medium transition ${
                              isSelected
                                ? 'bg-brand-coral-500 font-bold text-white shadow-[0_0_10px_rgba(255,114,94,0.55)]'
                                : 'text-brand-navy-700 hover:bg-brand-coral-50 hover:text-brand-coral-700 hover:shadow-[0_0_10px_rgba(255,114,94,0.4)]'
                            }`}
                          >
                            {hr}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-center text-[11px] font-semibold uppercase text-brand-navy-500">
                      Min
                    </p>
                    <div className="flex max-h-36 flex-col gap-1 overflow-y-auto pr-0.5">
                      {MINUTES.map((min) => {
                        const isSelected = minuteStr === min;
                        return (
                          <button
                            key={min}
                            type="button"
                            aria-label={`Minute ${min}`}
                            onClick={() => applyTimeParts(hour12, min, period)}
                            className={`rounded-lg py-1 text-xs font-medium transition ${
                              isSelected
                                ? 'bg-brand-coral-500 font-bold text-white shadow-[0_0_10px_rgba(255,114,94,0.55)]'
                                : 'text-brand-navy-700 hover:bg-brand-coral-50 hover:text-brand-coral-700 hover:shadow-[0_0_10px_rgba(255,114,94,0.4)]'
                            }`}
                          >
                            {min}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-center text-[11px] font-semibold uppercase text-brand-navy-500">
                      AM/PM
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {PERIODS.map((p) => {
                        const isSelected = period === p;
                        return (
                          <button
                            key={p}
                            type="button"
                            aria-label={`Period ${p}`}
                            onClick={() => applyTimeParts(hour12, minuteStr, p)}
                            className={`rounded-lg py-2 text-xs font-semibold transition ${
                              isSelected
                                ? 'bg-brand-coral-500 font-bold text-white shadow-[0_0_10px_rgba(255,114,94,0.55)]'
                                : 'text-brand-navy-700 hover:bg-brand-coral-50 hover:text-brand-coral-700 hover:shadow-[0_0_10px_rgba(255,114,94,0.4)]'
                            }`}
                          >
                            {p}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-brand-navy-100 pt-2.5 text-xs">
            <button
              type="button"
              onClick={selectToday}
              className="rounded-lg px-2.5 py-1 font-semibold text-brand-coral-600 hover:bg-brand-coral-50"
            >
              Today
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                  setTimeOpen(false);
                }}
                className="rounded-lg px-2.5 py-1 font-medium text-brand-navy-500 hover:bg-brand-navy-100"
              >
                Clear
              </button>
              {includeTime && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setTimeOpen(false);
                  }}
                  className="rounded-lg bg-brand-coral-500 px-2.5 py-1 font-semibold text-white hover:bg-brand-coral-600"
                >
                  Done
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
