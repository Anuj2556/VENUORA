import request from 'supertest';
import app from '../app.js';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

describe('Booking History & Cancellation API', () => {
  let aliceToken;
  let bobToken;
  let aliceId;
  let upcomingEvent;

  const futureDate = (days) =>
    new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  const pastDate = (days) =>
    new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  beforeAll(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    const aliceReg = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@venuora.com',
      password: 'password123',
    });
    aliceToken = aliceReg.body.token;
    aliceId = aliceReg.body.user.id;

    const bobReg = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@venuora.com',
      password: 'password123',
    });
    bobToken = bobReg.body.token;

    upcomingEvent = await Event.create({
      eventCode: 'EVT-CAN-01',
      name: 'Venuora Comedy Night',
      venue: 'Pune Stage',
      category: 'Entertainment',
      date: futureDate(6),
      ticketPrice: 500,
      totalSeats: 20,
      availableSeats: 20,
    });
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  describe('GET /api/bookings/me', () => {
    it('returns only the authenticated user bookings with populated event info', async () => {
      await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ ticketQuantity: 2 });

      await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${bobToken}`)
        .send({ ticketQuantity: 3 });

      const aliceRes = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${aliceToken}`);

      expect(aliceRes.status).toBe(200);
      expect(aliceRes.body.bookings).toHaveLength(1);
      expect(aliceRes.body.bookings[0]).toMatchObject({
        ticketQuantity: 2,
        totalPrice: 1000,
        status: 'confirmed',
      });
      expect(aliceRes.body.bookings[0].event.name).toBe('Venuora Comedy Night');
    });

    it('requires authentication (401)', async () => {
      const res = await request(app).get('/api/bookings/me');
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('allows the booking owner to cancel before event starts, restores seats, and keeps record', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ ticketQuantity: 4 });

      const bookingId = bookRes.body.booking._id;
      expect((await Event.findById(upcomingEvent._id)).availableSeats).toBe(16);

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${aliceToken}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking).toMatchObject({
        _id: bookingId,
        status: 'cancelled',
        ticketQuantity: 4,
        ticketPriceAtBooking: 500,
        totalPrice: 2000,
      });

      const refreshedEvent = await Event.findById(upcomingEvent._id);
      expect(refreshedEvent.availableSeats).toBe(20);

      const retainedBooking = await Booking.findById(bookingId);
      expect(retainedBooking).not.toBeNull();
      expect(retainedBooking.status).toBe('cancelled');
    });

    it('blocks a non-owner from cancelling another user booking (403)', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ ticketQuantity: 2 });

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookRes.body.booking._id}/cancel`)
        .set('Authorization', `Bearer ${bobToken}`);

      expect(cancelRes.status).toBe(403);
      expect((await Event.findById(upcomingEvent._id)).availableSeats).toBe(18);
    });

    it('prevents cancelling the same booking twice and does not restore seats twice', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ ticketQuantity: 3 });

      const bookingId = bookRes.body.booking._id;

      const firstCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${aliceToken}`);
      expect(firstCancel.status).toBe(200);

      const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${aliceToken}`);
      expect(secondCancel.status).toBe(400);

      expect((await Event.findById(upcomingEvent._id)).availableSeats).toBe(20);
    });

    it('prevents cancellation after the event has already started', async () => {
      const startedEvent = await Event.create({
        eventCode: 'EVT-STARTED-01',
        name: 'Already Started Event',
        venue: 'Delhi',
        category: 'Workshop',
        date: pastDate(1),
        ticketPrice: 400,
        totalSeats: 15,
        availableSeats: 12,
      });

      const existingBooking = await Booking.create({
        user: aliceId,
        event: startedEvent._id,
        ticketQuantity: 3,
        ticketPriceAtBooking: 400,
        totalPrice: 1200,
        status: 'confirmed',
      });

      const cancelRes = await request(app)
        .post(`/api/bookings/${existingBooking._id}/cancel`)
        .set('Authorization', `Bearer ${aliceToken}`);

      expect(cancelRes.status).toBe(400);
      expect((await Booking.findById(existingBooking._id)).status).toBe('confirmed');
      expect((await Event.findById(startedEvent._id)).availableSeats).toBe(12);
    });
  });
});
