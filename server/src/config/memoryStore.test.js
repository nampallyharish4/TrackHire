const test = require('node:test');
const assert = require('node:assert/strict');
const {
  state,
  resetStore,
  filterAndPaginateApplications,
  computeApplicationStats,
} = require('./memoryStore');
const { createApplicationSchema } = require('../validators/application.validator');

const buildFixtureApplications = () => {
  const now = new Date();
  const daysOffset = (days) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    return d;
  };

  return [
    {
      _id: '65f000000000000000000101',
      company: 'Stripe',
      role: 'Frontend Software Engineer',
      jobType: 'Full-Time',
      workMode: 'Hybrid',
      status: 'Interviewing',
      appliedDate: daysOffset(-12),
      followUpDate: daysOffset(1),
    },
    {
      _id: '65f000000000000000000102',
      company: 'Linear',
      role: 'Full Stack Engineer',
      jobType: 'Full-Time',
      workMode: 'Remote',
      status: 'Offer',
      appliedDate: daysOffset(-18),
    },
    {
      _id: '65f000000000000000000103',
      company: 'Vercel',
      role: 'Software Engineer, DX',
      jobType: 'Full-Time',
      workMode: 'Remote',
      status: 'Assessment',
      appliedDate: daysOffset(-7),
      followUpDate: daysOffset(2),
    },
    {
      _id: '65f000000000000000000104',
      company: 'Figma',
      role: 'Product Engineer Intern',
      jobType: 'Internship',
      workMode: 'Onsite',
      status: 'Applied',
      appliedDate: daysOffset(-5),
      followUpDate: daysOffset(-2),
    },
    {
      _id: '65f000000000000000000105',
      company: 'Notion',
      role: 'Software Engineer',
      jobType: 'Full-Time',
      workMode: 'Hybrid',
      status: 'Saved',
      appliedDate: daysOffset(-1),
    },
    {
      _id: '65f000000000000000000106',
      company: 'Airbnb',
      role: 'UI Engineer',
      jobType: 'Contract',
      workMode: 'Remote',
      status: 'Rejected',
      appliedDate: daysOffset(-15),
    },
  ];
};

test('in-memory store starts completely empty with no seeded demo data', () => {
  resetStore();
  assert.equal(state.users.length, 0);
  assert.equal(state.applications.length, 0);
});

test('computeApplicationStats computes pipeline KPIs, response rate, and follow-up buckets', () => {
  const stats = computeApplicationStats(buildFixtureApplications());

  assert.equal(stats.totalApplications, 6);
  assert.equal(stats.activeApplications, 3); // Applied + Assessment + Interviewing
  assert.equal(stats.statusBreakdown.Offer, 1);
  assert.equal(stats.statusBreakdown.Interviewing, 1);
  assert.equal(stats.responseRate, 80); // 4 progressed out of 5 non-saved = 80%
  assert.equal(stats.followUps.overdue.length, 1);
  assert.equal(stats.followUps.upcoming.length, 2);
});

test('filterAndPaginateApplications filters by search, status, jobType, and workMode', () => {
  const fixtures = buildFixtureApplications();

  const bySearch = filterAndPaginateApplications(fixtures, { search: 'stripe' });
  assert.equal(bySearch.applications.length, 1);
  assert.equal(bySearch.applications[0].company, 'Stripe');

  const byWorkMode = filterAndPaginateApplications(fixtures, { workMode: 'On-site' });
  assert.equal(byWorkMode.applications.length, 1);
  assert.equal(byWorkMode.applications[0].company, 'Figma');

  const paginated = filterAndPaginateApplications(fixtures, { page: 2, limit: 2 });
  assert.equal(paginated.applications.length, 2);
  assert.equal(paginated.meta.totalPages, 3);
});

test('createApplicationSchema normalizes dates, jobType, workMode, and optional jobUrl', () => {
  const parsed = createApplicationSchema.parse({
    company: 'Acme Corp',
    role: 'Backend Engineer',
    jobType: 'Full-time',
    workMode: 'On-site',
    appliedDate: '2026-12-11',
    followUpDate: '',
    jobUrl: '',
  });

  assert.equal(parsed.jobType, 'Full-Time');
  assert.equal(parsed.workMode, 'Onsite');
  assert.ok(parsed.appliedDate instanceof Date);
  assert.equal(parsed.followUpDate, undefined);
});
