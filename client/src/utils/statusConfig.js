export const STATUS_CONFIG = {
  Saved: { label: 'Saved', color: 'secondary' },
  Applied: { label: 'Applied', color: 'primary' },
  Assessment: { label: 'Assessment', color: 'info' },
  Interviewing: { label: 'Interviewing', color: 'warning' },
  Offer: { label: 'Offer', color: 'success' },
  Rejected: { label: 'Rejected', color: 'danger' },
};

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};