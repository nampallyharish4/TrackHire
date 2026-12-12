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
});
