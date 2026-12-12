const request = require('supertest');
const app = require('../src/app');

describe('GET /api/health', () => {
  it('returns a successful health response without connecting to MongoDB', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: 'TrackHire API is healthy'
    });
  });
});

