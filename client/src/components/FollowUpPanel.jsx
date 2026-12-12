import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Calendar, ArrowRight, Check, CalendarClock } from 'lucide-react';
import { STATUS_CONFIG, formatDate } from '../utils/statusConfig';

const FollowUpItem = ({
  item,
  isOverdue,
  busy,
  onMarkFollowedUp,
  onReschedule,
  onInspect,
}) => {
  const buttonBorderClass = isOverdue
    ? 'border-red-200 dark:border-red-900/80 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/60'
    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white';

  return (
    <li
      className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        isOverdue ? '' : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors'
      }`}
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
          {item.role}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-300">{item.company}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              STATUS_CONFIG[item.status]?.textClass || 'text-slate-600 dark:text-slate-400'
            }
          >
            {item.status}
          </span>
          <span aria-hidden="true">·</span>
          <span
            className={`font-mono tabular-nums ${
              isOverdue
                ? 'text-red-700 dark:text-red-400 font-medium'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {isOverdue ? `Due ${formatDate(item.followUpDate)}` : formatDate(item.followUpDate)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
        {onMarkFollowedUp && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onMarkFollowedUp(item)}
            aria-label={`Mark ${item.role} at ${item.company} followed up`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/80 rounded-md hover:bg-emerald-50 dark:hover:bg-emerald-950/50 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            Done
          </button>
        )}
        {onReschedule && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onReschedule(item)}
            aria-label={`Reschedule ${item.role} at ${item.company}`}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border rounded-md disabled:opacity-50 transition-colors whitespace-nowrap ${buttonBorderClass}`}
          >
            <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
            Reschedule
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => onInspect(item)}
          aria-label={`View ${item.role} at ${item.company}`}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border rounded-md disabled:opacity-50 transition-colors whitespace-nowrap ${buttonBorderClass}`}
        >
          View
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
};

const FollowUpPanel = ({
  stats,
  onViewApplication,
  onMarkFollowedUp,
  onReschedule,
  busyId = null,
}) => {
  const navigate = useNavigate();

  if (!stats || !stats.followUps) return null;

  const overdueList = Array.isArray(stats.followUps.overdue) ? stats.followUps.overdue : [];
  const upcomingList = Array.isArray(stats.followUps.upcoming) ? stats.followUps.upcoming : [];

  const handleInspect = (item) => {
    if (onViewApplication) {
      onViewApplication(item._id);
    } else {
      navigate('/applications');
    }
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 h-full flex flex-col transition-colors">
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Follow-Up Alerts
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Overdue items and upcoming reminders (next 3 days)
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
          {overdueList.length} overdue · {upcomingList.length} upcoming
        </span>
      </div>

      {overdueList.length === 0 && upcomingList.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4">
          <Calendar className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-3" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">All caught up</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
            No overdue or upcoming follow-ups scheduled for the next 3 days.
          </p>
        </div>
      ) : (
        <div className="space-y-6 flex-1">
          {/* Overdue Section */}
          {overdueList.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400 mb-2.5">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Overdue ({overdueList.length})</span>
              </div>
              <ul className="divide-y divide-red-100 dark:divide-red-900/50 border border-red-200 dark:border-red-900/70 bg-red-50/40 dark:bg-red-950/30 rounded-lg">
                {overdueList.map((item) => (
                  <FollowUpItem
                    key={item._id}
                    item={item}
                    isOverdue
                    busy={busyId === item._id}
                    onMarkFollowedUp={onMarkFollowedUp}
                    onReschedule={onReschedule}
                    onInspect={handleInspect}
                  />
                ))}
              </ul>
            </div>
          )}

          {/* Upcoming Section */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
              <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>Upcoming — Next 3 Days ({upcomingList.length})</span>
            </div>
            {upcomingList.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                No upcoming follow-ups in the next 3 days.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                {upcomingList.map((item) => (
                  <FollowUpItem
                    key={item._id}
                    item={item}
                    isOverdue={false}
                    busy={busyId === item._id}
                    onMarkFollowedUp={onMarkFollowedUp}
                    onReschedule={onReschedule}
                    onInspect={handleInspect}
                  />
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default FollowUpPanel;