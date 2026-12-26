import crypto from 'crypto';
import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import Event from '../models/Event.js';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

describe('Additional Backend Features (Saved Events, Password Reset, Admin Overview APIs)', () => {
  let userToken;
  let adminToken;
  let upcomingEvent;
  let secondEvent;

  const futureDate = (days) =>
    new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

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

    const userReg = await request(app).post('/api/auth/register').send({
      name: 'Riya Kapoor',
      email: 'riya@venuora.com',
      password: 'password123',
    });
    userToken = userReg.body.token;

    upcomingEvent = await Event.create({
      eventCode: 'EVT-MUS-01',
      name: 'Monsoon Acoustic Night',
      venue: 'Mumbai Courtyard',
      category: 'Music',
      date: futureDate(5),
      ticketPrice: 800,
      totalSeats: 100,
      availableSeats: 100,
    });

    secondEvent = await Event.create({
      eventCode: 'EVT-COM-01',
      name: 'Late Night Standup',
      venue: 'Bengaluru Comedy Club',
      category: 'Comedy',
      date: futureDate(8),
      ticketPrice: 500,
      totalSeats: 50,
      availableSeats: 50,
    });
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  describe('Saved Events (/api/users/me/saved-events)', () => {
    it('allows authenticated users to save, list, and remove saved events without duplicates', async () => {
      const unauth = await request(app).get('/api/users/me/saved-events');
      expect(unauth.status).toBe(401);

      const saveRes = await request(app)
        .post(`/api/users/me/saved-events/${upcomingEvent._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(saveRes.status).toBe(200);
      expect(saveRes.body.savedEvents).toHaveLength(1);

      // Saving same event twice should be idempotent
      const dupSave = await request(app)
        .post(`/api/users/me/saved-events/${upcomingEvent._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(dupSave.status).toBe(200);
      expect(dupSave.body.savedEvents).toHaveLength(1);

      const listRes = await request(app)
        .get('/api/users/me/saved-events')
        .set('Authorization', `Bearer ${userToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.savedEvents[0].name).toBe('Monsoon Acoustic Night');

      const delRes = await request(app)
        .delete(`/api/users/me/saved-events/${upcomingEvent._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(delRes.status).toBe(200);
      expect(delRes.body.savedEvents).toHaveLength(0);
    });
  });

  describe('Forgot & Reset Password (/api/auth/forgot-password, /api/auth/reset-password)', () => {
    it('generates a hashed reset token and allows password reset with a valid token', async () => {
      const forgotRes = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'riya@venuora.com' });

      expect(forgotRes.status).toBe(200);
      expect(forgotRes.body.emailSent).toBe(false);

      const rawToken = 'valid-reset-token-12345';
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      await User.updateOne(
        { email: 'riya@venuora.com' },
        {
          resetPasswordTokenHash: tokenHash,
          resetPasswordExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      );

      const resetRes = await request(app).post('/api/auth/reset-password').send({
        token: rawToken,
        newPassword: 'newSecurePassword1',
      });
      expect(resetRes.status).toBe(200);

      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'riya@venuora.com',
        password: 'newSecurePassword1',
      });
      expect(loginRes.status).toBe(200);
      expect(loginRes.body.token).toBeTruthy();

      // Re-using the same token must fail
      const reuseRes = await request(app).post('/api/auth/reset-password').send({
        token: rawToken,
        newPassword: 'anotherPassword1',
      });
      expect(reuseRes.status).toBe(400);
    });
  });

  describe('Admin Overview Endpoints (/api/admin/bookings, /users, /analytics)', () => {
    beforeEach(async () => {
      const book1 = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ ticketQuantity: 2 });

      const book2 = await request(app)
        .post(`/api/events/${secondEvent._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ ticketQuantity: 3 });

      await request(app)
        .post(`/api/bookings/${book2.body.booking._id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(book1.status).toBe(201);
    });

    it('restricts /api/admin/* endpoints to admins (403 for regular users)', async () => {
      const bRes = await request(app)
        .get('/api/admin/bookings')
        .set('Authorization', `Bearer ${userToken}`);
      expect(bRes.status).toBe(403);

      const uRes = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${userToken}`);
      expect(uRes.status).toBe(403);

      const aRes = await request(app)
        .get('/api/admin/analytics')
        .set('Authorization', `Bearer ${userToken}`);
      expect(aRes.status).toBe(403);
    });

    it('returns populated bookings with search and status filters for admin', async () => {
      const allRes = await request(app)
        .get('/api/admin/bookings')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(allRes.status).toBe(200);
      expect(allRes.body.bookings).toHaveLength(2);

      const confirmedRes = await request(app)
        .get('/api/admin/bookings?status=confirmed')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(confirmedRes.status).toBe(200);
      expect(confirmedRes.body.bookings).toHaveLength(1);
      expect(confirmedRes.body.bookings[0].event.name).toBe('Monsoon Acoustic Night');
    });

    it('returns users without passwords and accurate booking counts for admin', async () => {
      const res = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.users).toHaveLength(2);
      const riya = res.body.users.find((u) => u.email === 'riya@venuora.com');
      expect(riya).toBeDefined();
      expect(riya.password).toBeUndefined();
      expect(riya.bookingCount).toBe(2);
    });

    it('returns real aggregated analytics metrics for admin', async () => {
      const res = await request(app)
        .get('/api/admin/analytics')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.analytics).toMatchObject({
        totalEvents: 2,
        upcomingEvents: 2,
        totalUsers: 2,
        confirmedBookingsCount: 1,
        cancelledBookingsCount: 1,
        totalTicketsSold: 2,
        totalConfirmedRevenue: 1600,
      });
      expect(res.body.analytics.categoryBreakdown.length).toBeGreaterThanOrEqual(2);
    });
  });
});
