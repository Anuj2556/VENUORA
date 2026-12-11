import { asyncHandler } from '../utils/asyncHandler.js';
import { validateBookTickets } from '../validators/bookingValidator.js';
import { bookTickets, getUserBookings, cancelBooking } from '../services/bookingService.js';

export const book = asyncHandler(async (req, res) => {
  const { ticketQuantity } = validateBookTickets(req.body);
  const booking = await bookTickets(req.params.id, req.user.id, ticketQuantity, req.user.role);
  res.status(201).json({ booking });
});

export const listMyBookings = asyncHandler(async (req, res) => {
  const bookings = await getUserBookings(req.user.id);
  res.status(200).json({ bookings });
});

export const cancel = asyncHandler(async (req, res) => {
  const booking = await cancelBooking(req.params.id, req.user.id);
  res.status(200).json({ booking });
});
