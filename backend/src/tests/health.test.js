import request from 'supertest';
import app from '../app.js';

describe('Health Check API', () => {
  it('GET /api/health returns 200 ok for Venuora API', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      service: 'Venuora API',
    });
  });
});
