import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

describe('Ticket Booking API (POST /api/events/:id/book)', () => {
  let userOneToken;
  let userTwoToken;
  let adminToken;
  let upcomingEvent;
  let pastEvent;
  let soldOutEvent;

  const futureDate = (days) =>
    new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  const pastDate = (days) =>
    new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  beforeAll(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await User.create({
      name: 'Admin User',
      email: 'admin@venuora.com',
      password: 'password123',
      role: 'admin',
    });
    adminToken = (
      await request(app).post('/api/auth/login').send({
        email: 'admin@venuora.com',
        password: 'password123',
      })
    ).body.token;

    const u1 = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@venuora.com',
      password: 'password123',
    });
    userOneToken = u1.body.token;

    const u2 = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@venuora.com',
      password: 'password123',
    });
    userTwoToken = u2.body.token;

    upcomingEvent = await Event.create({
      eventCode: 'EVT-BOOK-01',
      name: 'Venuora Live Concert',
      venue: 'Mumbai Dome',
      category: 'Concert',
      date: futureDate(7),
      ticketPrice: 750,
      totalSeats: 10,
      availableSeats: 4,
    });

    pastEvent = await Event.create({
      eventCode: 'EVT-PAST-01',
      name: 'Yesterday Meetup',
      venue: 'Delhi Hub',
      category: 'Conference',
      date: pastDate(2),
      ticketPrice: 500,
      totalSeats: 20,
      availableSeats: 10,
    });

    soldOutEvent = await Event.create({
      eventCode: 'EVT-SOLD-01',
      name: 'Sold Out Show',
      venue: 'Bengaluru Arena',
      category: 'Concert',
      date: futureDate(5),
      ticketPrice: 1200,
      totalSeats: 50,
      availableSeats: 0,
    });
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  it('requires authentication to book tickets (401)', async () => {
    const res = await request(app)
      .post(`/api/events/${upcomingEvent._id}/book`)
      .send({ ticketQuantity: 1 });

    expect(res.status).toBe(401);
  });

  it('prevents admin accounts from booking tickets (403) without changing seats', async () => {
    const res = await request(app)
      .post(`/api/events/${upcomingEvent._id}/book`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketQuantity: 1 });

    expect(res.status).toBe(403);
    const unchanged = await Event.findById(upcomingEvent._id);
    expect(unchanged.availableSeats).toBe(4);
  });

  it('creates a confirmed booking, calculates total price, and decrements availableSeats', async () => {
    const res = await request(app)
      .post(`/api/events/${upcomingEvent._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ ticketQuantity: 2 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      ticketQuantity: 2,
      ticketPriceAtBooking: 750,
      totalPrice: 1500,
      status: 'confirmed',
    });
    expect(res.body.booking.bookingDate).toBeTruthy();

    const updatedEvent = await Event.findById(upcomingEvent._id);
    expect(updatedEvent.availableSeats).toBe(2);
  });

  it('preserves the booking price snapshot even if the event ticketPrice changes later', async () => {
    const bookRes = await request(app)
      .post(`/api/events/${upcomingEvent._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ ticketQuantity: 2 });

    expect(bookRes.status).toBe(201);

    await request(app)
      .put(`/api/events/${upcomingEvent._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketPrice: 1500 });

    const savedBooking = await Booking.findById(bookRes.body.booking._id);
    expect(savedBooking.ticketPriceAtBooking).toBe(750);
    expect(savedBooking.totalPrice).toBe(1500);
  });

  it('rejects zero, negative, non-integer, and invalid ticket quantities without changing seats', async () => {
    for (const badQty of [0, -2, 1.5, 'two', null]) {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${userOneToken}`)
        .send({ ticketQuantity: badQty });

      expect(res.status).toBe(400);
    }

    const unchanged = await Event.findById(upcomingEvent._id);
    expect(unchanged.availableSeats).toBe(4);
  });

  it('rejects booking more seats than available without changing seat count', async () => {
    const res = await request(app)
      .post(`/api/events/${upcomingEvent._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ ticketQuantity: 5 });

    expect(res.status).toBe(409);

    const unchanged = await Event.findById(upcomingEvent._id);
    expect(unchanged.availableSeats).toBe(4);
  });

  it('rejects booking a sold-out event without changing seat count', async () => {
    const res = await request(app)
      .post(`/api/events/${soldOutEvent._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ ticketQuantity: 1 });

    expect(res.status).toBe(409);

    const unchanged = await Event.findById(soldOutEvent._id);
    expect(unchanged.availableSeats).toBe(0);
  });

  it('rejects booking a past event without changing seat count', async () => {
    const res = await request(app)
      .post(`/api/events/${pastEvent._id}/book`)
      .set('Authorization', `Bearer ${userOneToken}`)
      .send({ ticketQuantity: 2 });

    expect(res.status).toBe(400);

    const unchanged = await Event.findById(pastEvent._id);
    expect(unchanged.availableSeats).toBe(10);
  });

  it('prevents overselling when simultaneous booking requests compete for the last seats', async () => {
    const [resOne, resTwo] = await Promise.all([
      request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${userOneToken}`)
        .send({ ticketQuantity: 3 }),
      request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${userTwoToken}`)
        .send({ ticketQuantity: 3 }),
    ]);

    const statuses = [resOne.status, resTwo.status].sort();
    expect(statuses).toEqual([201, 409]);

    const refreshedEvent = await Event.findById(upcomingEvent._id);
    expect(refreshedEvent.availableSeats).toBe(1);

    const confirmedBookings = await Booking.find({
      event: upcomingEvent._id,
      status: 'confirmed',
    });
    expect(confirmedBookings).toHaveLength(1);
    expect(confirmedBookings[0].ticketQuantity).toBe(3);
  });
});
