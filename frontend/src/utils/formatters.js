function padTwo(num) {
  return String(num).padStart(2, '0');
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

/**
 * Format a date string as DD/MM/YYYY, hh:mm AM/PM consistently across all pages.
 */
export function formatEventDate(dateString) {
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';

  const day = padTwo(d.getDate());
  const month = padTwo(d.getMonth() + 1);
  const year = d.getFullYear();

  const hours24 = d.getHours();
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = padTwo(hours24 % 12 || 12);
  const minutes = padTwo(d.getMinutes());

  return `${day}/${month}/${year}, ${hours12}:${minutes} ${period}`;
}

/**
 * Format a date string as DD/MM/YYYY hh:mm AM/PM for editable date-time inputs.
 */
export function formatDisplayDateTime(dateString) {
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';

  const day = padTwo(d.getDate());
  const month = padTwo(d.getMonth() + 1);
  const year = d.getFullYear();

  const hours24 = d.getHours();
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = padTwo(hours24 % 12 || 12);
  const minutes = padTwo(d.getMinutes());

  return `${day}/${month}/${year} ${hours12}:${minutes} ${period}`;
}

/**
 * Parse DD/MM/YYYY (and optional hh:mm AM/PM or HH:mm) into structured parts + Date object.
 */
export function parseDisplayDate(value) {
  if (!value || typeof value !== 'string') return null;

  const trimmed = value.trim();
  const match =
    /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?:\s*(AM|PM))?)?$/i.exec(trimmed);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]) - 1;
  const year = Number(match[3]);

  let hour24 = 18;
  let minute = 0;

  if (match[4] !== undefined && match[5] !== undefined) {
    const rawHour = Number(match[4]);
    minute = Number(match[5]);
    const periodMatch = match[6]?.toUpperCase();

    if (minute < 0 || minute > 59) return null;

    if (periodMatch) {
      if (rawHour < 1 || rawHour > 12) return null;
      hour24 = periodMatch === 'PM' ? (rawHour % 12) + 12 : rawHour % 12;
    } else {
      if (rawHour < 0 || rawHour > 23) return null;
      hour24 = rawHour;
    }
  }

  const dateObj = new Date(year, month, day, hour24, minute, 0, 0);
  if (
    dateObj.getFullYear() !== year ||
    dateObj.getMonth() !== month ||
    dateObj.getDate() !== day
  ) {
    return null;
  }

  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = padTwo(hour24 % 12 || 12);

  return {
    year,
    month,
    day,
    hour24,
    minute,
    hour12,
    minuteStr: padTwo(minute),
    period,
    dateObj,
  };
}

/**
 * Convert DD/MM/YYYY display date into ISO YYYY-MM-DD for API query params.
 */
export function toApiDateParam(displayDate) {
  const parsed = parseDisplayDate(displayDate);
  if (!parsed) return '';
  return `${parsed.year}-${padTwo(parsed.month + 1)}-${padTwo(parsed.day)}`;
}

export function isEventPast(dateString) {
  return new Date(dateString).getTime() <= Date.now();
}
