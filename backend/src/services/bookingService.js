import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Book tickets for an upcoming event inside an ACID MongoDB transaction.
 * Uses an atomic conditional update on availableSeats to prevent overselling.
 */
export async function bookTickets(eventId, userId, ticketQuantity, userRole = 'user') {
  if (userRole === 'admin') {
    throw new ApiError(403, 'Admin accounts cannot book tickets. Please use a regular user account.');
  }

  const session = await mongoose.startSession();
  let createdBooking;

  try {
    await session.withTransaction(async () => {
      const now = new Date();

      const updatedEvent = await Event.findOneAndUpdate(
        {
          _id: eventId,
          date: { $gt: now },
          availableSeats: { $gte: ticketQuantity },
        },
        { $inc: { availableSeats: -ticketQuantity } },
        { new: true, session },
      );

      if (!updatedEvent) {
        const existingEvent = await Event.findById(eventId).session(session);
        if (!existingEvent) {
          throw new ApiError(404, 'Event not found.');
        }
        if (existingEvent.date <= now) {
          throw new ApiError(400, 'Past or already-started events cannot be booked.');
        }
        if (existingEvent.availableSeats === 0) {
          throw new ApiError(409, 'This event is sold out.');
        }
        throw new ApiError(
          409,
          `Only ${existingEvent.availableSeats} seat(s) available for this event.`,
        );
      }

      const ticketPriceAtBooking = updatedEvent.ticketPrice;
      const totalPrice = ticketQuantity * ticketPriceAtBooking;

      const [booking] = await Booking.create(
        [
          {
            user: userId,
            event: updatedEvent._id,
            ticketQuantity,
            ticketPriceAtBooking,
            totalPrice,
            bookingDate: now,
            status: 'confirmed',
          },
        ],
        { session },
      );

      createdBooking = booking;
    });
  } finally {
    await session.endSession();
  }

  return createdBooking.populate('event', 'eventCode name venue category date ticketPrice availableSeats');
}

/**
 * List all bookings belonging to the authenticated user, newest first.
 */
export async function getUserBookings(userId) {
  return Booking.find({ user: userId })
    .populate('event', 'eventCode name venue category date ticketPrice availableSeats')
    .sort({ createdAt: -1 });
}

/**
 * Cancel an eligible confirmed booking before the event starts and restore seats atomically.
 */
export async function cancelBooking(bookingId, userId) {
  const session = await mongoose.startSession();
  let cancelledBooking;

  try {
    await session.withTransaction(async () => {
      const existingBooking = await Booking.findById(bookingId)
        .populate('event')
        .session(session);

      if (!existingBooking) {
        throw new ApiError(404, 'Booking not found.');
      }

      if (existingBooking.user.toString() !== userId) {
        throw new ApiError(403, 'You are not authorized to cancel this booking.');
      }

      if (existingBooking.status === 'cancelled') {
        throw new ApiError(400, 'This booking has already been cancelled.');
      }

      if (!existingBooking.event) {
        throw new ApiError(404, 'Associated event not found.');
      }

      if (existingBooking.event.date <= new Date()) {
        throw new ApiError(400, 'Bookings cannot be cancelled after the event has started.');
      }

      const updatedBooking = await Booking.findOneAndUpdate(
        { _id: bookingId, status: 'confirmed' },
        { $set: { status: 'cancelled', cancelledAt: new Date() } },
        { new: true, session },
      ).populate('event', 'eventCode name venue category date ticketPrice availableSeats');

      if (!updatedBooking) {
        throw new ApiError(400, 'This booking has already been cancelled.');
      }

      await Event.findByIdAndUpdate(
        existingBooking.event._id,
        { $inc: { availableSeats: existingBooking.ticketQuantity } },
        { session },
      );

      cancelledBooking = updatedBooking;
    });
  } finally {
    await session.endSession();
  }

  return cancelledBooking;
}
