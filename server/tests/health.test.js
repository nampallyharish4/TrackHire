const request = require('supertest');
const app = require('../src/app');

describe('GET /api/health', () => {
  it('returns 200 with healthy status payload', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: 'TrackHire API is healthy',
    });
    expect(typeof response.body.environment).toBe('string');
    expect(['connected', 'memory']).toContain(response.body.database);
  });

  it('returns 404 JSON for unknown API routes and 400 for malformed JSON payloads', async () => {
    const notFoundRes = await request(app).get('/api/unknown-endpoint');
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.body.success).toBe(false);

    const badJsonRes = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken');
    expect(badJsonRes.status).toBe(400);
    expect(badJsonRes.body.success).toBe(false);
  });
});
