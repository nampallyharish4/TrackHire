const { z } = require('zod');

const normalizeJobType = (val) => {
  if (typeof val !== 'string') return val;
  const map = {
    'full-time': 'Full-Time',
    'part-time': 'Part-Time',
    contract: 'Contract',
    internship: 'Internship',
    freelance: 'Contract',
  };
  return map[val.trim().toLowerCase()] || val.trim();
};

const normalizeWorkMode = (val) => {
  if (typeof val !== 'string') return val;
  const map = {
    'on-site': 'Onsite',
    onsite: 'Onsite',
    hybrid: 'Hybrid',
    remote: 'Remote',
  };
  return map[val.trim().toLowerCase()] || val.trim();
};

const optionalDateSchema = z.preprocess((val) => {
  if (val === '' || val === null || val === undefined) return undefined;
  if (val instanceof Date) return val;
  const parsed = new Date(val);
  return Number.isNaN(parsed.getTime()) ? val : parsed;
}, z.date().optional());

const jobTypeSchema = z.preprocess(
  normalizeJobType,
  z.enum(['Internship', 'Full-Time', 'Part-Time', 'Contract'])
);
const workModeSchema = z.preprocess(
  normalizeWorkMode,
  z.enum(['Remote', 'Hybrid', 'Onsite'])
);
const statusSchema = z.enum(['Saved', 'Applied', 'Assessment', 'Interviewing', 'Offer', 'Rejected']);

const isValidHttpUrl = (val) => {
  if (!val || /\s/.test(val)) return false;
  try {
    const parsed = new URL(val);
    const validHost = parsed.hostname === 'localhost' || parsed.hostname.includes('.');
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && validHost;
  } catch {
    return false;
  }
};

const optionalUrlSchema = z
  .string()
  .trim()
  .refine((val) => val === '' || isValidHttpUrl(val), {
    message: 'jobUrl must be a valid http/https URL or empty string',
  })
  .optional();

const createApplicationSchema = z.object({
  company: z.string().trim().min(1, 'Company is required').max(100, 'Company must be at most 100 characters'),
  role: z.string().trim().min(1, 'Role is required').max(100, 'Role must be at most 100 characters'),
  jobType: jobTypeSchema.default('Full-Time'),
  workMode: workModeSchema.default('Remote'),
  location: z.string().trim().max(100, 'Location must be at most 100 characters').optional(),
  status: statusSchema.default('Applied'),
  appliedDate: optionalDateSchema,
  followUpDate: optionalDateSchema,
  salaryRange: z.string().trim().max(60, 'Salary range must be at most 60 characters').optional(),
  source: z.string().trim().max(60, 'Source must be at most 60 characters').optional(),
  jobUrl: optionalUrlSchema,
  resumeVersion: z.string().trim().max(80, 'Resume version must be at most 80 characters').optional(),
  notes: z.string().trim().max(2000, 'Notes must be at most 2000 characters').optional(),
});

const clearableDateSchema = z.preprocess((val) => {
  if (val === undefined) return undefined;
  if (val === '' || val === null) return null;
  if (val instanceof Date) return val;
  const parsed = new Date(val);
  return Number.isNaN(parsed.getTime()) ? val : parsed;
}, z.date().nullable().optional());

const updateApplicationSchema = z.object({
  company: z.string().trim().min(1, 'Company is required').max(100, 'Company must be at most 100 characters').optional(),
  role: z.string().trim().min(1, 'Role is required').max(100, 'Role must be at most 100 characters').optional(),
  jobType: jobTypeSchema.optional(),
  workMode: workModeSchema.optional(),
  location: z.string().trim().max(100, 'Location must be at most 100 characters').optional(),
  status: statusSchema.optional(),
  appliedDate: optionalDateSchema,
  followUpDate: clearableDateSchema,
  salaryRange: z.string().trim().max(60, 'Salary range must be at most 60 characters').optional(),
  source: z.string().trim().max(60, 'Source must be at most 60 characters').optional(),
  jobUrl: optionalUrlSchema,
  resumeVersion: z.string().trim().max(80, 'Resume version must be at most 80 characters').optional(),
  notes: z.string().trim().max(2000, 'Notes must be at most 2000 characters').optional(),
  statusNote: z.string().trim().max(500, 'Status note must be at most 500 characters').optional(),
});

module.exports = {
  createApplicationSchema,
  updateApplicationSchema,
  normalizeJobType,
  normalizeWorkMode,
};