import { useEffect } from 'react';
import { X, ExternalLink, Pencil } from 'lucide-react';
import {
  STATUS_CONFIG,
  formatDate,
  formatDateTime,
  isSafeExternalUrl,
} from '../utils/statusConfig';

const ApplicationDetailDrawer = ({ show, onHide, application, onEdit }) => {
  useEffect(() => {
    if (!show) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onHide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [show, onHide]);

  if (!show || !application) return null;

  const history = Array.isArray(application.statusHistory)
    ? [...application.statusHistory].reverse()
    : [];

  const metadataRows = [
    { label: 'Status', value: application.status, highlight: STATUS_CONFIG[application.status]?.textClass },
    { label: 'Job Type', value: application.jobType || '—' },
    { label: 'Work Mode', value: application.workMode || '—' },
    { label: 'Location', value: application.location || '—' },
    { label: 'Salary Range', value: application.salaryRange || '—', mono: true },
    { label: 'Source', value: application.source || '—' },
    { label: 'Resume Version', value: application.resumeVersion || '—', mono: true },
    { label: 'Applied Date', value: formatDate(application.appliedDate), mono: true },
    { label: 'Follow-Up Date', value: formatDate(application.followUpDate), mono: true },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 dark:bg-slate-950/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onHide();
      }}
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg h-full flex flex-col border-l border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="drawer-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100 truncate"
            >
              {application.role}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5 truncate">
              {application.company}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(application)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                Edit
              </button>
            )}
            <button
              type="button"
              onClick={onHide}
              aria-label="Close details drawer"
              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          {/* Job Metadata */}
          <section>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Application Details
            </h3>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {metadataRows.map((row) => (
                <div key={row.label}>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">{row.label}</dt>
                  <dd
                    className={`mt-0.5 font-medium ${
                      row.highlight || 'text-slate-900 dark:text-slate-100'
                    } ${row.mono ? 'font-mono tabular-nums text-xs' : ''}`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            {isSafeExternalUrl(application.jobUrl) && (
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <a
                  href={application.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                >
                  Open original job posting
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </section>

          {/* Notes */}
          {application.notes && (
            <section className="pt-6 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">Notes</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {application.notes}
              </p>
            </section>
          )}

          {/* Status History Vertical Timeline */}
          <section className="pt-6 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-baseline justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Status History
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {history.length} {history.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>

            {history.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No status changes recorded yet.
              </p>
            ) : (
              <ol className="relative border-l border-slate-200 dark:border-slate-700 ml-2 space-y-5">
                {history.map((entry, idx) => (
                  <li key={`${entry.status}-${idx}`} className="pl-5 relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-400 dark:border-slate-500"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          STATUS_CONFIG[entry.status]?.textClass ||
                          'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {entry.status}
                      </span>
                      <time className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {formatDateTime(entry.changedAt)}
                      </time>
                    </div>
                    {entry.note && (
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{entry.note}</p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetailDrawer;