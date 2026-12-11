import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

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

function padTwo(num) {
  return String(num).padStart(2, '0');
}

function parseDateParts(value) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const hours = match[4] ?? '18';
  const minutes = match[5] ?? '00';
  const probe = new Date(year, month, day);
  if (probe.getFullYear() !== year || probe.getMonth() !== month || probe.getDate() !== day) {
    return null;
  }
  return { year, month, day, time: `${hours}:${minutes}` };
}

/**
 * Custom date input supporting both direct keyboard entry and a round-edged themed calendar popup.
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
  const containerRef = useRef(null);

  const parsed = useMemo(() => parseDateParts(value), [value]);
  const initialDate = useMemo(() => {
    if (parsed) return new Date(parsed.year, parsed.month, 1);
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }, [parsed]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [timeValue, setTimeValue] = useState(parsed?.time || '18:00');

  useEffect(() => {
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      setTimeValue(parsed.time);
    }
  }, [parsed]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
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

  function formatOutput(year, month, day, timeStr) {
    const datePart = `${year}-${padTwo(month + 1)}-${padTwo(day)}`;
    return includeTime ? `${datePart}T${timeStr}` : datePart;
  }

  function handleSelectDay(day) {
    onChange(formatOutput(viewYear, viewMonth, day, timeValue));
    if (!includeTime) {
      setOpen(false);
    }
  }

  function handleTimeChange(newTime) {
    setTimeValue(newTime);
    if (parsed) {
      onChange(formatOutput(parsed.year, parsed.month, parsed.day, newTime));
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
    onChange(formatOutput(now.getFullYear(), now.getMonth(), now.getDate(), timeValue));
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
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || (includeTime ? 'YYYY-MM-DDTHH:mm' : 'YYYY-MM-DD')}
          className="w-full rounded-xl border border-brand-navy-200 bg-white py-2 pl-3.5 pr-10 text-sm text-brand-navy transition focus:border-brand-coral-500 focus:outline-none focus:ring-2 focus:ring-brand-coral-500/20"
        />
        <button
          type="button"
          aria-label="Open calendar"
          onClick={() => setOpen((prev) => !prev)}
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
            <div className="mt-3 flex items-center justify-between border-t border-brand-navy-100 pt-3">
              <label htmlFor={`${id}-time`} className="text-xs font-semibold text-brand-navy-600">
                Time
              </label>
              <input
                id={`${id}-time`}
                type="time"
                value={timeValue}
                onChange={(e) => handleTimeChange(e.target.value)}
                className="rounded-xl border border-brand-navy-200 px-2.5 py-1 text-xs text-brand-navy focus:border-brand-coral-500 focus:outline-none"
              />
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
                }}
                className="rounded-lg px-2.5 py-1 font-medium text-brand-navy-500 hover:bg-brand-navy-100"
              >
                Clear
              </button>
              {includeTime && (
                <button
                  type="button"
                  onClick={() => setOpen(false)}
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
