import Event from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Create a new event with availableSeats initialized to totalSeats.
 */
export async function createEvent(input, adminUserId) {
  const existing = await Event.findOne({ eventCode: input.eventCode });
  if (existing) {
    throw new ApiError(409, `Event code "${input.eventCode}" already exists.`);
  }

  const event = await Event.create({
    ...input,
    availableSeats: input.totalSeats,
    createdBy: adminUserId,
  });

  return event;
}

/**
 * List events with search, category, venue, date range, and price range filters.
 * Past events are excluded unless includePast is explicitly 'true'.
 */
export async function listEvents(filters) {
  const query = {};
  const now = new Date();
  const dateFilter = {};

  if (filters.includePast !== 'true') {
    dateFilter.$gte = now;
  }

  if (filters.startDate) {
    dateFilter.$gte =
      dateFilter.$gte && dateFilter.$gte > filters.startDate ? dateFilter.$gte : filters.startDate;
  }

  if (filters.endDate) {
    dateFilter.$lte = filters.endDate;
  }

  if (Object.keys(dateFilter).length > 0) {
    query.date = dateFilter;
  }

  if (filters.search) {
    const pattern = new RegExp(escapeRegex(filters.search), 'i');
    query.$or = [{ name: pattern }, { venue: pattern }, { eventCode: pattern }];
  }

  if (filters.category) {
    query.category = new RegExp(`^${escapeRegex(filters.category)}$`, 'i');
  }

  if (filters.venue) {
    query.venue = new RegExp(escapeRegex(filters.venue), 'i');
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    query.ticketPrice = {};
    if (filters.minPrice !== undefined) {
      query.ticketPrice.$gte = filters.minPrice;
    }
    if (filters.maxPrice !== undefined) {
      query.ticketPrice.$lte = filters.maxPrice;
    }
  }

  return Event.find(query).sort({ date: 1 });
}

/**
 * Fetch a single event by its MongoDB ID.
 */
export async function getEventById(eventId) {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }
  return event;
}

/**
 * Update editable event fields while enforcing unique eventCode.
 */
export async function updateEvent(eventId, updates) {
  if (updates.eventCode) {
    const duplicate = await Event.findOne({
      eventCode: updates.eventCode,
      _id: { $ne: eventId },
    });
    if (duplicate) {
      throw new ApiError(409, `Event code "${updates.eventCode}" already exists.`);
    }
  }

  const event = await Event.findByIdAndUpdate(eventId, updates, {
    new: true,
    runValidators: true,
  });

  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  return event;
}

/**
 * Delete an event by ID.
 */
export async function deleteEvent(eventId) {
  const event = await Event.findByIdAndDelete(eventId);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }
  return event;
}

/**
 * Atomically add seats to both totalSeats and availableSeats for an event.
 */
export async function addSeatsToEvent(eventId, seats) {
  const event = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { totalSeats: seats, availableSeats: seats } },
    { new: true, runValidators: true },
  );

  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  return event;
}
