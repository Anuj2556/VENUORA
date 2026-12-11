import express from 'express';
import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';
import { errorMiddleware } from '../middleware/errorMiddleware.js';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

describe('Authentication & Authorization API', () => {
  beforeAll(async () => {
    await setupTestDB();
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user, hashes the password, and returns a JWT token', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: 'Aarav Sharma',
        email: 'aarav@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(201);
      expect(response.body.token).toBeTruthy();
      expect(response.body.user).toMatchObject({
        name: 'Aarav Sharma',
        email: 'aarav@example.com',
        role: 'user',
      });
      expect(response.body.user.password).toBeUndefined();

      const savedUser = await User.findOne({ email: 'aarav@example.com' }).select('+password');
      expect(savedUser).not.toBeNull();
      expect(savedUser.password).not.toBe('password123');
    });

    it('rejects duplicate email registration (case-insensitive) with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Aarav Sharma',
        email: 'aarav@example.com',
        password: 'password123',
      });

      const duplicateResponse = await request(app).post('/api/auth/register').send({
        name: 'Another Aarav',
        email: 'AARAV@example.com',
        password: 'password456',
      });

      expect(duplicateResponse.status).toBe(409);
      expect(duplicateResponse.body.message).toMatch(/already/i);
    });

    it('rejects invalid registration input with 400', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: '',
        email: 'not-an-email',
        password: '123',
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toBeTruthy();
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Priya Patel',
        email: 'priya@example.com',
        password: 'secretPassword1',
      });
    });

    it('logs in with valid credentials and returns user + JWT', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'priya@example.com',
        password: 'secretPassword1',
      });

      expect(response.status).toBe(200);
      expect(response.body.token).toBeTruthy();
      expect(response.body.user).toMatchObject({
        name: 'Priya Patel',
        email: 'priya@example.com',
        role: 'user',
      });
      expect(response.body.user.password).toBeUndefined();
    });

    it('rejects incorrect password with 401', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'priya@example.com',
        password: 'wrongPassword',
      });

      expect(response.status).toBe(401);
      expect(response.body.token).toBeUndefined();
    });

    it('rejects unknown email with 401', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'secretPassword1',
      });

      expect(response.status).toBe(401);
    });

    it('rejects missing login fields with 400', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'priya@example.com',
      });

      expect(response.status).toBe(400);
    });
  });

  describe('JWT protection & Admin authorization', () => {
    it('allows GET /api/auth/me with a valid JWT token', async () => {
      const registerRes = await request(app).post('/api/auth/register').send({
        name: 'Meera Nair',
        email: 'meera@example.com',
        password: 'password123',
      });

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${registerRes.body.token}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.user).toMatchObject({
        name: 'Meera Nair',
        email: 'meera@example.com',
        role: 'user',
      });
    });

    it('rejects GET /api/auth/me when JWT is missing or invalid with 401', async () => {
      const missingRes = await request(app).get('/api/auth/me');
      expect(missingRes.status).toBe(401);

      const invalidRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(invalidRes.status).toBe(401);
    });

    it('blocks normal users from admin-only routes (403) and allows admins (200)', async () => {
      const testApp = express();
      testApp.get('/admin-only', authMiddleware, adminMiddleware, (_req, res) => {
        res.status(200).json({ ok: true });
      });
      testApp.use(errorMiddleware);

      await request(app).post('/api/auth/register').send({
        name: 'Regular User',
        email: 'user@example.com',
        password: 'password123',
      });
      const userLogin = await request(app).post('/api/auth/login').send({
        email: 'user@example.com',
        password: 'password123',
      });

      const userForbidden = await request(testApp)
        .get('/admin-only')
        .set('Authorization', `Bearer ${userLogin.body.token}`);
      expect(userForbidden.status).toBe(403);

      await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin',
      });
      const adminLogin = await request(app).post('/api/auth/login').send({
        email: 'admin@example.com',
        password: 'password123',
      });

      const adminAllowed = await request(testApp)
        .get('/admin-only')
        .set('Authorization', `Bearer ${adminLogin.body.token}`);
      expect(adminAllowed.status).toBe(200);
      expect(adminAllowed.body).toEqual({ ok: true });
    });
  });
});
