import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import Event from '../models/Event.js';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

describe('Event Management & Seat Addition API', () => {
  let adminToken;
  let userToken;

  const futureDate = (daysFromNow) =>
    new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
  const pastDate = (daysAgo) =>
    new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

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
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@venuora.com',
      password: 'password123',
    });
    adminToken = adminLogin.body.token;

    await request(app).post('/api/auth/register').send({
      name: 'Normal User',
      email: 'user@venuora.com',
      password: 'password123',
    });
    const userLogin = await request(app).post('/api/auth/login').send({
      email: 'user@venuora.com',
      password: 'password123',
    });
    userToken = userLogin.body.token;
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  describe('POST /api/events', () => {
    it('allows an admin to create a new event and sets availableSeats = totalSeats', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'evt-tech-01',
          name: 'Venuora Tech Summit',
          description: 'Annual developer conference',
          venue: 'Bengaluru Convention Center',
          category: 'Conference',
          date: futureDate(10),
          ticketPrice: 1500,
          totalSeats: 120,
        });

      expect(response.status).toBe(201);
      expect(response.body.event).toMatchObject({
        eventCode: 'EVT-TECH-01',
        name: 'Venuora Tech Summit',
        venue: 'Bengaluru Convention Center',
        category: 'Conference',
        ticketPrice: 1500,
        totalSeats: 120,
        availableSeats: 120,
      });
    });

    it('blocks normal users from creating an event with 403', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'EVT-USER-01',
          name: 'Unauthorized Event',
          venue: 'Mumbai',
          category: 'Music',
          date: futureDate(5),
          ticketPrice: 500,
          totalSeats: 50,
        });

      expect(response.status).toBe(403);
    });

    it('rejects duplicate eventCode with 409', async () => {
      const payload = {
        eventCode: 'EVT-DUP-01',
        name: 'First Event',
        venue: 'Delhi',
        category: 'Workshop',
        date: futureDate(7),
        ticketPrice: 400,
        totalSeats: 40,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      const dupRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...payload, eventCode: 'evt-dup-01', name: 'Duplicate Code Event' });

      expect(dupRes.status).toBe(409);
    });

    it('rejects invalid event fields with 400', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: '',
          name: 'Bad Event',
          venue: 'Pune',
          category: 'Music',
          date: futureDate(3),
          ticketPrice: -100,
          totalSeats: 0,
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/events & GET /api/events/:id', () => {
    beforeEach(async () => {
      await Event.create([
        {
          eventCode: 'EVT-PAST-01',
          name: 'Old Jazz Night',
          venue: 'Mumbai Arena',
          category: 'Concert',
          date: pastDate(5),
          ticketPrice: 900,
          totalSeats: 100,
          availableSeats: 50,
        },
        {
          eventCode: 'EVT-UP-01',
          name: 'Indie Rock Night',
          venue: 'Mumbai Arena',
          category: 'Concert',
          date: futureDate(3),
          ticketPrice: 800,
          totalSeats: 100,
          availableSeats: 80,
        },
        {
          eventCode: 'EVT-UP-02',
          name: 'React & Node Workshop',
          venue: 'Hyderabad Hub',
          category: 'Workshop',
          date: futureDate(12),
          ticketPrice: 2200,
          totalSeats: 40,
          availableSeats: 40,
        },
        {
          eventCode: 'EVT-UP-03',
          name: 'AI Builders Meetup',
          venue: 'Bengaluru Tech Park',
          category: 'Conference',
          date: futureDate(20),
          ticketPrice: 1200,
          totalSeats: 150,
          availableSeats: 150,
        },
      ]);
    });

    it('lists only upcoming events sorted by nearest date first', async () => {
      const response = await request(app).get('/api/events');

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(3);
      expect(response.body.events.map((e) => e.eventCode)).toEqual([
        'EVT-UP-01',
        'EVT-UP-02',
        'EVT-UP-03',
      ]);
    });

    it('searches events by name or venue and filters by category and price range', async () => {
      const searchRes = await request(app).get('/api/events?search=mumbai');
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.events).toHaveLength(1);
      expect(searchRes.body.events[0].eventCode).toBe('EVT-UP-01');

      const filterRes = await request(app).get(
        '/api/events?category=Workshop&minPrice=2000&maxPrice=2500',
      );
      expect(filterRes.status).toBe(200);
      expect(filterRes.body.events).toHaveLength(1);
      expect(filterRes.body.events[0].eventCode).toBe('EVT-UP-02');
    });

    it('filters upcoming events by date range', async () => {
      const start = futureDate(10);
      const end = futureDate(25);
      const response = await request(app).get(`/api/events?startDate=${start}&endDate=${end}`);

      expect(response.status).toBe(200);
      expect(response.body.events.map((e) => e.eventCode)).toEqual(['EVT-UP-02', 'EVT-UP-03']);
    });

    it('fetches a single event by ID and returns 404 for unknown ID', async () => {
      const created = await Event.findOne({ eventCode: 'EVT-UP-01' });
      const foundRes = await request(app).get(`/api/events/${created._id}`);
      expect(foundRes.status).toBe(200);
      expect(foundRes.body.event.name).toBe('Indie Rock Night');

      const missingRes = await request(app).get('/api/events/507f1f77bcf86cd799439011');
      expect(missingRes.status).toBe(404);
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id', () => {
    let sampleEvent;

    beforeEach(async () => {
      sampleEvent = await Event.create({
        eventCode: 'EVT-EDIT-01',
        name: 'Original Name',
        venue: 'Chennai',
        category: 'Conference',
        date: futureDate(8),
        ticketPrice: 1000,
        totalSeats: 60,
        availableSeats: 60,
      });
    });

    it('allows admin to update an event and blocks normal users', async () => {
      const forbiddenRes = await request(app)
        .put(`/api/events/${sampleEvent._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Hacked Name' });
      expect(forbiddenRes.status).toBe(403);

      const updateRes = await request(app)
        .put(`/api/events/${sampleEvent._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Summit', ticketPrice: 1250 });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.event).toMatchObject({
        name: 'Updated Summit',
        ticketPrice: 1250,
      });
    });

    it('allows admin to delete an event and blocks normal users', async () => {
      const forbiddenRes = await request(app)
        .delete(`/api/events/${sampleEvent._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbiddenRes.status).toBe(403);

      const deleteRes = await request(app)
        .delete(`/api/events/${sampleEvent._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleteRes.status).toBe(200);

      const getAfterDelete = await request(app).get(`/api/events/${sampleEvent._id}`);
      expect(getAfterDelete.status).toBe(404);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    let sampleEvent;

    beforeEach(async () => {
      sampleEvent = await Event.create({
        eventCode: 'EVT-SEAT-01',
        name: 'Seat Test Event',
        venue: 'Kolkata',
        category: 'Workshop',
        date: futureDate(6),
        ticketPrice: 600,
        totalSeats: 50,
        availableSeats: 20,
      });
    });

    it('allows admin to add valid seats and updates both availableSeats and totalSeats', async () => {
      const response = await request(app)
        .post(`/api/events/${sampleEvent._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 15 });

      expect(response.status).toBe(200);
      expect(response.body.event).toMatchObject({
        totalSeats: 65,
        availableSeats: 35,
      });
    });

    it('rejects non-admin users with 403', async () => {
      const response = await request(app)
        .post(`/api/events/${sampleEvent._id}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 10 });

      expect(response.status).toBe(403);
    });

    it('rejects zero, negative, or non-integer seat additions with 400 without changing seats', async () => {
      for (const badSeats of [0, -5, 2.5, 'ten']) {
        const res = await request(app)
          .post(`/api/events/${sampleEvent._id}/add-seats`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ seats: badSeats });
        expect(res.status).toBe(400);
      }

      const unchanged = await Event.findById(sampleEvent._id);
      expect(unchanged.totalSeats).toBe(50);
      expect(unchanged.availableSeats).toBe(20);
    });
  });
});
