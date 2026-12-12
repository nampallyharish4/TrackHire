import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { applicationsApi } from '../api/applications.api';
import {
  STATUS_LIST,
  JOB_TYPES,
  WORK_MODES,
  toDateInputValue,
  isSafeExternalUrl,
} from '../utils/statusConfig';

const createEmptyForm = () => ({
  company: '',
  role: '',
  jobType: 'Full-Time',
  workMode: 'Remote',
  location: '',
  status: 'Applied',
  appliedDate: new Date().toISOString().split('T')[0],
  followUpDate: '',
  salaryRange: '',
  source: '',
  jobUrl: '',
  resumeVersion: '',
  notes: '',
  statusNote: '',
});

const ApplicationModal = ({ show, onHide, onSuccess, application = null }) => {
  const isEditMode = Boolean(application);
  const [formData, setFormData] = useState(createEmptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!show) return;
    if (application) {
      setFormData({
        company: application.company || '',
        role: application.role || '',
        jobType: application.jobType || 'Full-Time',
        workMode: application.workMode || 'Remote',
        location: application.location || '',
        status: application.status || 'Applied',
        appliedDate: toDateInputValue(application.appliedDate),
        followUpDate: toDateInputValue(application.followUpDate),
        salaryRange: application.salaryRange || '',
        source: application.source || '',
        jobUrl: application.jobUrl || '',
        resumeVersion: application.resumeVersion || '',
        notes: application.notes || '',
        statusNote: '',
      });
    } else {
      setFormData(createEmptyForm());
    }
    setFieldErrors({});
    setServerError('');
  }, [application, show]);

  useEffect(() => {
    if (!show) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) onHide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [show, loading, onHide]);

  if (!show) return null;

  const statusChanged = isEditMode && application && formData.status !== application.status;

  const validate = () => {
    const errs = {};
    if (!formData.company.trim()) errs.company = 'Company is required';
    if (!formData.role.trim()) errs.role = 'Role is required';
    if (formData.jobUrl.trim() && !isSafeExternalUrl(formData.jobUrl)) {
      errs.jobUrl = 'Enter a valid http:// or https:// URL';
    }
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setLoading(true);
    setServerError('');

    const payload = {
      company: formData.company.trim(),
      role: formData.role.trim(),
      jobType: formData.jobType,
      workMode: formData.workMode,
      location: formData.location.trim(),
      status: formData.status,
      appliedDate: formData.appliedDate || undefined,
      followUpDate: formData.followUpDate,
      salaryRange: formData.salaryRange.trim(),
      source: formData.source.trim(),
      jobUrl: formData.jobUrl.trim(),
      resumeVersion: formData.resumeVersion.trim(),
      notes: formData.notes.trim(),
    };

    if (statusChanged && formData.statusNote.trim()) {
      payload.statusNote = formData.statusNote.trim();
    }

    try {
      if (isEditMode) {
        await applicationsApi.updateApplication(application._id, payload);
        toast.success('Application updated');
      } else {
        await applicationsApi.createApplication(payload);
        toast.success('Application added');
      }
      onSuccess();
      onHide();
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (Array.isArray(apiErrors) && apiErrors.length > 0) {
        const mapped = {};
        apiErrors.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        setFieldErrors(mapped);
      }
      setServerError(err.response?.data?.message || 'Failed to save application');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 ${
      fieldErrors[field] ? 'border-red-400 dark:border-red-500' : 'border-slate-300 dark:border-slate-700'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 dark:bg-slate-950/75 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onHide();
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2
              id="application-modal-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              {isEditMode ? 'Edit Application' : 'Add New Application'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isEditMode
                ? 'Update role details or record a pipeline stage transition.'
                : 'Log a job or internship application to track progress and follow-ups.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onHide}
            disabled={loading}
            aria-label="Close modal"
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 overflow-hidden">
          <div className="px-6 py-5 overflow-y-auto space-y-4">
            {serverError && (
              <div
                role="alert"
                className="px-4 py-3 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg"
              >
                {serverError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="app-company"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Company <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <input
                  id="app-company"
                  name="company"
                  type="text"
                  placeholder="e.g. Stripe"
                  value={formData.company}
                  onChange={handleChange}
                  className={inputClass('company')}
                />
                {fieldErrors.company && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.company}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="app-role"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Role <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <input
                  id="app-role"
                  name="role"
                  type="text"
                  placeholder="e.g. Frontend Software Engineer"
                  value={formData.role}
                  onChange={handleChange}
                  className={inputClass('role')}
                />
                {fieldErrors.role && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.role}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="app-status"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Status
                </label>
                <select
                  id="app-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={inputClass('status')}
                >
                  {STATUS_LIST.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="app-jobType"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Job Type
                </label>
                <select
                  id="app-jobType"
                  name="jobType"
                  value={formData.jobType}
                  onChange={handleChange}
                  className={inputClass('jobType')}
                >
                  {JOB_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="app-workMode"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Work Mode
                </label>
                <select
                  id="app-workMode"
                  name="workMode"
                  value={formData.workMode}
                  onChange={handleChange}
                  className={inputClass('workMode')}
                >
                  {WORK_MODES.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            {statusChanged && (
              <div className="p-3.5 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-lg">
                <label
                  htmlFor="app-statusNote"
                  className="block text-xs font-medium text-blue-900 dark:text-blue-200 mb-1"
                >
                  Status Change Note (added to status history timeline)
                </label>
                <input
                  id="app-statusNote"
                  name="statusNote"
                  type="text"
                  placeholder={`Note for moving from ${application.status} to ${formData.status}...`}
                  value={formData.statusNote}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-blue-200 dark:border-blue-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                {fieldErrors.statusNote && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.statusNote}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="app-appliedDate"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Applied Date
                </label>
                <input
                  id="app-appliedDate"
                  name="appliedDate"
                  type="date"
                  value={formData.appliedDate}
                  onChange={handleChange}
                  className={`${inputClass('appliedDate')} font-mono`}
                />
                {fieldErrors.appliedDate && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.appliedDate}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="app-followUpDate"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Follow-Up Date
                </label>
                <input
                  id="app-followUpDate"
                  name="followUpDate"
                  type="date"
                  value={formData.followUpDate}
                  onChange={handleChange}
                  className={`${inputClass('followUpDate')} font-mono`}
                />
                {fieldErrors.followUpDate && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.followUpDate}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="app-location"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Location
                </label>
                <input
                  id="app-location"
                  name="location"
                  type="text"
                  placeholder="e.g. San Francisco, CA"
                  value={formData.location}
                  onChange={handleChange}
                  className={inputClass('location')}
                />
                {fieldErrors.location && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.location}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="app-salaryRange"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Salary Range
                </label>
                <input
                  id="app-salaryRange"
                  name="salaryRange"
                  type="text"
                  placeholder="e.g. $140k - $170k"
                  value={formData.salaryRange}
                  onChange={handleChange}
                  className={inputClass('salaryRange')}
                />
                {fieldErrors.salaryRange && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.salaryRange}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="app-source"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Source
                </label>
                <input
                  id="app-source"
                  name="source"
                  type="text"
                  placeholder="e.g. LinkedIn, Referral, Company Site"
                  value={formData.source}
                  onChange={handleChange}
                  className={inputClass('source')}
                />
                {fieldErrors.source && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.source}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="app-resumeVersion"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Resume Version
                </label>
                <input
                  id="app-resumeVersion"
                  name="resumeVersion"
                  type="text"
                  placeholder="e.g. v2.4-frontend"
                  value={formData.resumeVersion}
                  onChange={handleChange}
                  className={inputClass('resumeVersion')}
                />
                {fieldErrors.resumeVersion && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.resumeVersion}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="app-jobUrl"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Job Posting URL
              </label>
              <input
                id="app-jobUrl"
                name="jobUrl"
                type="url"
                placeholder="https://company.com/careers/role"
                value={formData.jobUrl}
                onChange={handleChange}
                className={inputClass('jobUrl')}
              />
              {fieldErrors.jobUrl && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.jobUrl}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="app-notes"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Notes
              </label>
              <textarea
                id="app-notes"
                name="notes"
                rows={3}
                placeholder="Interview feedback, recruiter contacts, preparation notes..."
                value={formData.notes}
                onChange={handleChange}
                className={inputClass('notes')}
              />
              {fieldErrors.notes && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.notes}</p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-end gap-3 rounded-b-xl">
            <button
              type="button"
              onClick={onHide}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {loading ? 'Saving...' : isEditMode ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplicationModal;