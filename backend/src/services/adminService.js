import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import User from '../models/User.js';

/**
 * List all bookings across all users for administrators, with optional search & status filters.
 */
export async function listAllBookings({ search, status } = {}) {
  const query = {};
  if (status === 'confirmed' || status === 'cancelled') {
    query.status = status;
  }

  const bookings = await Booking.find(query)
    .populate('user', 'name email role')
    .populate('event', 'eventCode name venue category date ticketPrice')
    .sort({ createdAt: -1 });

  if (!search || !search.trim()) {
    return bookings;
  }

  const needle = search.trim().toLowerCase();
  return bookings.filter((b) => {
    const userMatch =
      b.user?.name?.toLowerCase().includes(needle) ||
      b.user?.email?.toLowerCase().includes(needle);
    const eventMatch =
      b.event?.name?.toLowerCase().includes(needle) ||
      b.event?.eventCode?.toLowerCase().includes(needle) ||
      b.event?.venue?.toLowerCase().includes(needle);
    const idMatch = b._id.toString().toLowerCase().includes(needle);
    return Boolean(userMatch || eventMatch || idMatch);
  });
}

/**
 * List all registered users (without sensitive fields) along with their booking counts.
 */
export async function listAllUsers({ search, role } = {}) {
  const query = {};
  if (role === 'user' || role === 'admin') {
    query.role = role;
  }
  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(escaped, 'i');
    query.$or = [{ name: pattern }, { email: pattern }];
  }

  const [users, bookingCounts] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }),
    Booking.aggregate([{ $group: { _id: '$user', count: { $sum: 1 } } }]),
  ]);

  const countMap = new Map(bookingCounts.map((item) => [item._id.toString(), item.count]));

  return users.map((u) => ({
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
    bookingCount: countMap.get(u._id.toString()) || 0,
  }));
}

/**
 * Aggregate real platform metrics across Events, Users, and Bookings for Admin Analytics.
 */
export async function getAdminAnalytics() {
  const now = new Date();
  const [events, users, bookings] = await Promise.all([
    Event.find({}),
    User.find({}, 'role'),
    Booking.find({}, 'status ticketQuantity totalPrice'),
  ]);

  let upcomingEvents = 0;
  let pastEvents = 0;
  let totalSeats = 0;
  let availableSeats = 0;
  const categoryMap = new Map();

  for (const ev of events) {
    if (ev.date > now) {
      upcomingEvents += 1;
    } else {
      pastEvents += 1;
    }
    totalSeats += ev.totalSeats || 0;
    availableSeats += ev.availableSeats || 0;

    const cat = ev.category || 'Other';
    const current = categoryMap.get(cat) || {
      category: cat,
      eventCount: 0,
      totalSeats: 0,
      availableSeats: 0,
      bookedSeats: 0,
    };
    current.eventCount += 1;
    current.totalSeats += ev.totalSeats || 0;
    current.availableSeats += ev.availableSeats || 0;
    current.bookedSeats += (ev.totalSeats || 0) - (ev.availableSeats || 0);
    categoryMap.set(cat, current);
  }

  let confirmedBookingsCount = 0;
  let cancelledBookingsCount = 0;
  let totalTicketsSold = 0;
  let totalConfirmedRevenue = 0;

  for (const booking of bookings) {
    if (booking.status === 'confirmed') {
      confirmedBookingsCount += 1;
      totalTicketsSold += booking.ticketQuantity || 0;
      totalConfirmedRevenue += booking.totalPrice || 0;
    } else if (booking.status === 'cancelled') {
      cancelledBookingsCount += 1;
    }
  }

  const totalAdmins = users.filter((u) => u.role === 'admin').length;

  return {
    totalEvents: events.length,
    upcomingEvents,
    pastEvents,
    totalSeats,
    availableSeats,
    bookedSeats: totalSeats - availableSeats,
    totalUsers: users.length,
    totalAdmins,
    confirmedBookingsCount,
    cancelledBookingsCount,
    totalTicketsSold,
    totalConfirmedRevenue,
    categoryBreakdown: Array.from(categoryMap.values()).sort(
      (a, b) => b.eventCount - a.eventCount,
    ),
  };
}
