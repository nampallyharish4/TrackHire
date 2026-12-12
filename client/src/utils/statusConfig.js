export const STATUS_LIST = [
  'Saved',
  'Applied',
  'Assessment',
  'Interviewing',
  'Offer',
  'Rejected',
];

export const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship'];
export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];

export const STATUS_CONFIG = {
  Saved: {
    label: 'Saved',
    textClass: 'text-slate-600 dark:text-slate-300',
    selectClass:
      'border-slate-300 text-slate-700 bg-white dark:border-slate-700 dark:text-slate-200 dark:bg-slate-800',
    chartColor: '#64748b',
    darkChartColor: '#94a3b8',
  },
  Applied: {
    label: 'Applied',
    textClass: 'text-blue-700 dark:text-blue-400',
    selectClass:
      'border-blue-300 text-blue-800 bg-blue-50/50 dark:border-blue-800 dark:text-blue-300 dark:bg-blue-950/60',
    chartColor: '#2563eb',
    darkChartColor: '#3b82f6',
  },
  Assessment: {
    label: 'Assessment',
    textClass: 'text-violet-700 dark:text-violet-400',
    selectClass:
      'border-violet-300 text-violet-800 bg-violet-50/50 dark:border-violet-800 dark:text-violet-300 dark:bg-violet-950/60',
    chartColor: '#7c3aed',
    darkChartColor: '#a78bfa',
  },
  Interviewing: {
    label: 'Interviewing',
    textClass: 'text-amber-700 dark:text-amber-400',
    selectClass:
      'border-amber-300 text-amber-800 bg-amber-50/60 dark:border-amber-800 dark:text-amber-300 dark:bg-amber-950/50',
    chartColor: '#d97706',
    darkChartColor: '#f59e0b',
  },
  Offer: {
    label: 'Offer',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    selectClass:
      'border-emerald-300 text-emerald-800 bg-emerald-50/60 dark:border-emerald-800 dark:text-emerald-300 dark:bg-emerald-950/50',
    chartColor: '#16a34a',
    darkChartColor: '#22c55e',
  },
  Rejected: {
    label: 'Rejected',
    textClass: 'text-red-700 dark:text-red-400',
    selectClass:
      'border-red-300 text-red-800 bg-red-50/50 dark:border-red-900 dark:text-red-300 dark:bg-red-950/50',
    chartColor: '#dc2626',
    darkChartColor: '#ef4444',
  },
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (dateString) => {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const toDateInputValue = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

export const isSafeExternalUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    const validHost = parsed.hostname === 'localhost' || parsed.hostname.includes('.');
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && validHost;
  } catch {
    return false;
  }
};