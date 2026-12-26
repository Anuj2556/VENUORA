import User from '../models/User.js';
import Event from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Retrieve the authenticated user's saved events list.
 */
export async function getSavedEvents(userId) {
  const user = await User.findById(userId).populate(
    'savedEvents',
    'eventCode name description venue category date ticketPrice totalSeats availableSeats',
  );
  if (!user) {
    throw new ApiError(401, 'User account not found.');
  }
  return user.savedEvents || [];
}

/**
 * Save an event to the authenticated user's saved list without duplicates.
 */
export async function saveEventForUser(userId, eventId) {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $addToSet: { savedEvents: event._id } },
    { new: true },
  ).populate(
    'savedEvents',
    'eventCode name description venue category date ticketPrice totalSeats availableSeats',
  );

  if (!user) {
    throw new ApiError(401, 'User account not found.');
  }
  return user.savedEvents || [];
}

/**
 * Remove an event from the authenticated user's saved list.
 */
export async function removeSavedEventForUser(userId, eventId) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $pull: { savedEvents: eventId } },
    { new: true },
  ).populate(
    'savedEvents',
    'eventCode name description venue category date ticketPrice totalSeats availableSeats',
  );

  if (!user) {
    throw new ApiError(401, 'User account not found.');
  }
  return user.savedEvents || [];
}
