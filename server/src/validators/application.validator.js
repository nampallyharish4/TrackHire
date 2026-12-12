const { z } = require('zod');

const jobTypeSchema = z.enum(['Internship', 'Full-Time', 'Part-Time', 'Contract']);
const workModeSchema = z.enum(['Remote', 'Hybrid', 'Onsite']);
const statusSchema = z.enum(['Saved', 'Applied', 'Assessment', 'Interviewing', 'Offer', 'Rejected']);

const createApplicationSchema = z.object({
  company: z.string().trim().min(1, 'Company is required').max(100, 'Company must be at most 100 characters'),
  role: z.string().trim().min(1, 'Role is required').max(100, 'Role must be at most 100 characters'),
  jobType: jobTypeSchema.default('Full-Time'),
  workMode: workModeSchema.default('Remote'),
  location: z.string().trim().max(100, 'Location must be at most 100 characters').optional(),
  status: statusSchema.default('Applied'),
  appliedDate: z.date().optional(),
  followUpDate: z.date().optional(),
  salaryRange: z.string().trim().max(60, 'Salary range must be at most 60 characters').optional(),
  source: z.string().trim().max(60, 'Source must be at most 60 characters').optional(),
  jobUrl: z.string().trim().refine((val) => val === '' || /^https?:\/\/.+/.test(val), {
    message: 'jobUrl must be a valid http/https URL or empty string',
  }),
  resumeVersion: z.string().trim().max(80, 'Resume version must be at most 80 characters').optional(),
  notes: z.string().trim().max(2000, 'Notes must be at most 2000 characters').optional(),
});

const updateApplicationSchema = z.object({
  company: z.string().trim().max(100, 'Company must be at most 100 characters').optional(),
  role: z.string().trim().max(100, 'Role must be at most 100 characters').optional(),
  jobType: jobTypeSchema.optional(),
  workMode: workModeSchema.optional(),
  location: z.string().trim().max(100, 'Location must be at most 100 characters').optional(),
  status: statusSchema.optional(),
  appliedDate: z.date().optional(),
  followUpDate: z.date().optional(),
  salaryRange: z.string().trim().max(60, 'Salary range must be at most 60 characters').optional(),
  source: z.string().trim().max(60, 'Source must be at most 60 characters').optional(),
  jobUrl: z.string().trim().refine((val) => val === '' || /^https?:\/\/.+/.test(val), {
    message: 'jobUrl must be a valid http/https URL or empty string',
  }).optional(),
  resumeVersion: z.string().trim().max(80, 'Resume version must be at most 80 characters').optional(),
  notes: z.string().trim().max(2000, 'Notes must be at most 2000 characters').optional(),
});

module.exports = { createApplicationSchema, updateApplicationSchema };