const request = require('supertest');
const app = require('../src/app');
const { connectTestDB, clearTestDB, closeTestDB } = require('./setup');

const registerAndGetToken = async (email, name = 'Test User') => {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'Password123!',
  });
  return res.body.data.token;
};

beforeAll(async () => {
  await connectTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await closeTestDB();
});

describe('Applications API (/api/applications)', () => {
  it('creates an application with initial statusHistory length of 1', async () => {
    const token = await registerAndGetToken('user1@example.com');

    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Stripe',
        role: 'Software Engineer',
        jobType: 'Full-Time',
        workMode: 'Remote',
        status: 'Applied',
        jobUrl: '',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.application.company).toBe('Stripe');
    expect(res.body.data.application.statusHistory).toHaveLength(1);
    expect(res.body.data.application.statusHistory[0].status).toBe('Applied');
  });

  it('supports search, status filtering, and pagination metadata', async () => {
    const token = await registerAndGetToken('user2@example.com');

    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Stripe', role: 'Frontend Engineer', status: 'Interviewing' });
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Linear', role: 'Backend Engineer', status: 'Applied' });
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Vercel', role: 'DX Engineer', status: 'Applied' });

    const searchRes = await request(app)
      .get('/api/applications?search=stripe')
      .set('Authorization', `Bearer ${token}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.applications).toHaveLength(1);
    expect(searchRes.body.data.applications[0].company).toBe('Stripe');

    const filterRes = await request(app)
      .get('/api/applications?status=Applied&page=1&limit=1')
      .set('Authorization', `Bearer ${token}`);
    expect(filterRes.status).toBe(200);
    expect(filterRes.body.data.applications).toHaveLength(1);
    expect(filterRes.body.data.meta).toEqual({
      page: 1,
      limit: 1,
      total: 2,
      totalPages: 2,
    });

    const page2Res = await request(app)
      .get('/api/applications?status=Applied&page=2&limit=1')
      .set('Authorization', `Bearer ${token}`);
    expect(page2Res.status).toBe(200);
    expect(page2Res.body.data.applications).toHaveLength(1);
    expect(page2Res.body.data.meta.page).toBe(2);

    const normalizedFilterRes = await request(app)
      .get('/api/applications?workMode=On-site&jobType=full-time')
      .set('Authorization', `Bearer ${token}`);
    expect(normalizedFilterRes.status).toBe(200);
    expect(normalizedFilterRes.body.data.applications).toHaveLength(0);
  });

  it('appends statusHistory only when status changes and allows clearing optional fields', async () => {
    const token = await registerAndGetToken('user3@example.com');

    const createRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Figma',
        role: 'Product Engineer',
        status: 'Applied',
        followUpDate: '2026-12-20',
        jobUrl: 'https://figma.com/jobs',
      });

    const appId = createRes.body.data.application._id;

    // Updating notes only should NOT duplicate statusHistory
    const notesRes = await request(app)
      .patch(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ notes: 'Followed up with recruiter', followUpDate: '', jobUrl: '' });

    expect(notesRes.status).toBe(200);
    expect(notesRes.body.data.application.statusHistory).toHaveLength(1);
    expect(notesRes.body.data.application.followUpDate).toBeUndefined();
    expect(notesRes.body.data.application.jobUrl).toBe('');

    // Updating status SHOULD append a new statusHistory entry with note
    const statusRes = await request(app)
      .patch(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Interviewing', statusNote: 'Passed recruiter phone screen' });

    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.application.statusHistory).toHaveLength(2);
    expect(statusRes.body.data.application.statusHistory[1].status).toBe('Interviewing');
    expect(statusRes.body.data.application.statusHistory[1].note).toBe(
      'Passed recruiter phone screen'
    );
  });

  it('enforces user isolation (404) and returns 400 for invalid ObjectIds', async () => {
    const tokenA = await registerAndGetToken('usera@example.com', 'User A');
    const tokenB = await registerAndGetToken('userb@example.com', 'User B');

    const createRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ company: 'Notion', role: 'Full Stack Engineer' });

    const appId = createRes.body.data.application._id;

    // Invalid ObjectId -> 400
    const badIdRes = await request(app)
      .get('/api/applications/not-a-valid-id')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(badIdRes.status).toBe(400);

    // User B cannot GET, PATCH, or DELETE User A's application
    const getRes = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(getRes.status).toBe(404);

    const patchRes = await request(app)
      .patch(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'Offer' });
    expect(patchRes.status).toBe(404);

    const deleteRes = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(deleteRes.status).toBe(404);
  });

  it('computes accurate stats, zero-safe responseRate, and overdue/upcoming follow-ups', async () => {
    const token = await registerAndGetToken('stats@example.com');

    // Empty account stats -> no NaN or crash
    const emptyRes = await request(app)
      .get('/api/applications/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.data.totalApplications).toBe(0);
    expect(emptyRes.body.data.responseRate).toBe(0);

    const pastDate = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    const tomorrowDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Acme', role: 'SWE', status: 'Applied', followUpDate: pastDate });
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Beta', role: 'FE', status: 'Interviewing', followUpDate: tomorrowDate });
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Gamma', role: 'BE', status: 'Saved' });

    const statsRes = await request(app)
      .get('/api/applications/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.totalApplications).toBe(3);
    expect(statsRes.body.data.activeApplications).toBe(2);
    expect(statsRes.body.data.responseRate).toBe(50); // 1 progressed out of 2 non-saved
    expect(statsRes.body.data.followUps.overdue).toHaveLength(1);
    expect(statsRes.body.data.followUps.overdue[0].company).toBe('Acme');
    expect(statsRes.body.data.followUps.upcoming).toHaveLength(1);
    expect(statsRes.body.data.followUps.upcoming[0].company).toBe('Beta');
  });

  it('deletes an application and confirms it is removed', async () => {
    const token = await registerAndGetToken('delete@example.com');

    const createRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Datadog', role: 'Systems Engineer' });

    const appId = createRes.body.data.application._id;

    const delRes = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.success).toBe(true);

    const fetchRes = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(fetchRes.status).toBe(404);
  });

  it('returns 400 with field errors for missing required fields and malformed jobUrl', async () => {
    const token = await registerAndGetToken('validate@example.com');

    const missingRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: '', role: '' });

    expect(missingRes.status).toBe(400);
    expect(missingRes.body.success).toBe(false);
    expect(missingRes.body.errors.map((e) => e.field)).toEqual(
      expect.arrayContaining(['company', 'role'])
    );

    const badUrlRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Acme',
        role: 'SWE',
        jobUrl: 'https://not a valid url',
      });

    expect(badUrlRes.status).toBe(400);
    expect(badUrlRes.body.success).toBe(false);
    expect(badUrlRes.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'jobUrl' })])
    );

    const noTldUrlRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Acme',
        role: 'SWE',
        jobUrl: 'https://notavalidhost',
      });

    expect(noTldUrlRes.status).toBe(400);
    expect(noTldUrlRes.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'jobUrl' })])
    );
  });
});
