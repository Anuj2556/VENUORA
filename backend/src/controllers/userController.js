import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getSavedEvents,
  saveEventForUser,
  removeSavedEventForUser,
} from '../services/userService.js';

export const listSavedEvents = asyncHandler(async (req, res) => {
  const savedEvents = await getSavedEvents(req.user.id);
  res.status(200).json({ savedEvents });
});

export const saveEvent = asyncHandler(async (req, res) => {
  const savedEvents = await saveEventForUser(req.user.id, req.params.eventId);
  res.status(200).json({ savedEvents });
});

export const unsaveEvent = asyncHandler(async (req, res) => {
  const savedEvents = await removeSavedEventForUser(req.user.id, req.params.eventId);
  res.status(200).json({ savedEvents });
});
