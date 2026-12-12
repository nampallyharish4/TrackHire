const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [100, 'Company must be at most 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [100, 'Role must be at most 100 characters'],
    },
    jobType: {
      type: String,
      enum: ['Internship', 'Full-Time', 'Part-Time', 'Contract'],
      default: 'Full-Time',
    },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'Onsite'],
      default: 'Remote',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location must be at most 100 characters'],
    },
    status: {
      type: String,
      enum: ['Saved', 'Applied', 'Assessment', 'Interviewing', 'Offer', 'Rejected'],
      default: 'Applied',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
    },
    salaryRange: {
      type: String,
      trim: true,
      maxlength: [60, 'Salary range must be at most 60 characters'],
    },
    source: {
      type: String,
      trim: true,
      maxlength: [60, 'Source must be at most 60 characters'],
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
    },
    resumeVersion: {
      type: String,
      trim: true,
      maxlength: [80, 'Resume version must be at most 80 characters'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes must be at most 2000 characters'],
    },
    statusHistory: [
      {
        status: {
          type: String,
          enum: ['Saved', 'Applied', 'Assessment', 'Interviewing', 'Offer', 'Rejected'],
        },
        changedAt: {
          type: Date,
          default: Date.now,
        },
        note: {
          type: String,
        },
      },
    ],
  },
  { timestamps: true }
);

// Compound indexes
applicationSchema.index({ user: 1, status: 1, appliedDate: -1 });
applicationSchema.index({ user: 1, followUpDate: 1 });

module.exports = mongoose.model('Application', applicationSchema);