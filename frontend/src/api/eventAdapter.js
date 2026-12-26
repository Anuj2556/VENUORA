import { formatCurrency, formatEventDate, isEventPast } from '../utils/formatters.js';

const CATEGORY_IMAGE_MAP = {
  music: '/images/music.jpg',
  concert: '/images/music.jpg',
  comedy: '/images/comedy.jpg',
  entertainment: '/images/comedy.jpg',
  sports: '/images/sports.jpg',
  workshops: '/images/workshops.jpg',
  workshop: '/images/workshops.jpg',
  nightlife: '/images/nightlife.jpg',
  theatre: '/images/theatre.jpg',
  conference: '/images/conference.jpg',
};

const CATEGORY_HIGHLIGHTS = {
  music: ['Live acoustic & full-band sound', 'Curated courtyard seating', 'Instant seat reservation'],
  comedy: ['Headlining stand-up lineup', 'Intimate club acoustics', 'Doors open 30 mins early'],
  sports: ['Floodlit arena atmosphere', 'Reserved spectator stands', 'Live scoreboard energy'],
  workshops: ['Hands-on guided session', 'All studio materials included', 'Small-group seating'],
  nightlife: ['Skyline rooftop atmosphere', 'Curated DJ sets till late', 'Limited capacity entry'],
  theatre: ['Live stage production', 'Acclaimed ensemble cast', 'Assigned auditorium entry'],
  conference: ['Industry keynote sessions', 'Interactive Q&A & networking', 'Verified entry pass'],
};

/**
 * Derive an image path deterministically from the event category.
 */
export function getCategoryImage(category = '') {
  const key = category.trim().toLowerCase();
  return CATEGORY_IMAGE_MAP[key] || '/images/conference.jpg';
}

/**
 * Extract city cleanly from a venue string (e.g. "Mumbai Dome" or "Studio, Bengaluru").
 */
export function extractCity(venue = '') {
  const parts = venue.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length > 1) {
    return parts[parts.length - 1];
  }
  const knownCities = ['Mumbai', 'Bengaluru', 'Bangalore', 'Delhi', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Goa'];
  const matched = knownCities.find((city) => venue.toLowerCase().includes(city.toLowerCase()));
  return matched || venue.trim();
}

/**
 * Map a raw backend Event document into a UI-ready view model.
 */
export function toEventViewModel(event) {
  const key = (event.category || '').trim().toLowerCase();
  const totalSeats = Number(event.totalSeats) || 0;
  const availableSeats = Number(event.availableSeats) || 0;
  const bookedSeats = Math.max(0, totalSeats - availableSeats);

  return {
    ...event,
    id: event._id,
    city: extractCity(event.venue),
    image: getCategoryImage(event.category),
    formattedDate: formatEventDate(event.date),
    formattedPrice: formatCurrency(event.ticketPrice),
    bookedSeats,
    isSoldOut: availableSeats === 0,
    isPast: isEventPast(event.date),
    highlights: CATEGORY_HIGHLIGHTS[key] || CATEGORY_HIGHLIGHTS.conference,
  };
}
