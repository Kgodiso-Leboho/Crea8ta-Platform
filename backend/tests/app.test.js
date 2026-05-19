import request from 'supertest';
import app from '../src/app.js';

describe('Health Check', () => {
  it('should return OK status', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.timestamp).toBeDefined();
  });
});

describe('404 Error Handling', () => {
  it('should return 404 for unknown routes', async () => {
    const response = await request(app).get('/api/unknown-route');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Route not found');
  });
});

describe('CORS Configuration', () => {
  it('should include CORS headers', async () => {
    const response = await request(app)
      .get('/health')
      .set('Origin', process.env.CORS_ORIGIN || 'http://localhost:5173');

    expect(response.headers['access-control-allow-origin']).toBeDefined();
  });
});
