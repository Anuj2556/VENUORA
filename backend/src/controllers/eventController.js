import { asyncHandler } from '../utils/asyncHandler.js';
import {
  validateCreateEvent,
  validateUpdateEvent,
  validateListEventsQuery,
  validateAddSeats,
} from '../validators/eventValidator.js';
import {
  createEvent,
  listEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeatsToEvent,
} from '../services/eventService.js';

export const create = asyncHandler(async (req, res) => {
  const input = validateCreateEvent(req.body);
  const event = await createEvent(input, req.user.id);
  res.status(201).json({ event });
});

export const list = asyncHandler(async (req, res) => {
  const filters = validateListEventsQuery(req.query);
  const events = await listEvents(filters);
  res.status(200).json({ events });
});

export const getOne = asyncHandler(async (req, res) => {
  const event = await getEventById(req.params.id);
  res.status(200).json({ event });
});

export const update = asyncHandler(async (req, res) => {
  const updates = validateUpdateEvent(req.body);
  const event = await updateEvent(req.params.id, updates);
  res.status(200).json({ event });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteEvent(req.params.id);
  res.status(200).json({ message: 'Event deleted successfully.' });
});

export const addSeats = asyncHandler(async (req, res) => {
  const { seats } = validateAddSeats(req.body);
  const event = await addSeatsToEvent(req.params.id, seats);
  res.status(200).json({ event });
});
