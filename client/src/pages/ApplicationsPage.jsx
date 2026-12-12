import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { Eye, Pencil, Trash2, Plus, Search, ChevronLeft, ChevronRight, RotateCcw, RefreshCw } from 'lucide-react';
import { applicationsApi } from '../api/applications.api';
import useDebounce from '../hooks/useDebounce';
import {
  STATUS_CONFIG,
  STATUS_LIST,
  JOB_TYPES,
  WORK_MODES,
  formatDate,
} from '../utils/statusConfig';
import ApplicationModal from '../components/ApplicationModal';
import ApplicationDetailDrawer from '../components/ApplicationDetailDrawer';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';

const ApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & sorting
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [status, setStatus] = useState('');
  const [jobType, setJobType] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [sortBy, setSortBy] = useState('appliedDate');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Modals & drawer
  const [showAppModal, setShowAppModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [drawerApp, setDrawerApp] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [appToDelete, setAppToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const hasActiveFilters = Boolean(search || status || jobType || workMode);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await applicationsApi.getApplications({
        search: debouncedSearch,
        status,
        jobType,
        workMode,
        sortBy,
        order,
        page,
        limit: 10,
      });
      setApplications(res.data.applications);
      setMeta(res.data.meta);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch applications';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, jobType, workMode, sortBy, order, page]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleClearFilters = () => {
    setSearch('');
    setStatus('');
    setJobType('');
    setWorkMode('');
    setSortBy('appliedDate');
    setOrder('desc');
    setPage(1);
  };

  const handleQuickStatusChange = async (appId, newStatus) => {
    try {
      const res = await applicationsApi.updateApplication(appId, { status: newStatus });
      const updated = res.data.application;
      setApplications((prev) =>
        prev.map((item) => (item._id === appId ? updated : item))
      );
      if (drawerApp && drawerApp._id === appId) {
        setDrawerApp(updated);
      }
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
      fetchApplications();
    }
  };

  const handleDeleteConfirm = async () => {
    if (!appToDelete) return;
    setDeleteLoading(true);
    try {
      await applicationsApi.deleteApplication(appToDelete._id);
      toast.success('Application deleted');
      if (drawerApp && drawerApp._id === appToDelete._id) {
        setShowDrawer(false);
        setDrawerApp(null);
      }
      setShowDeleteModal(false);
      setAppToDelete(null);
      if (applications.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchApplications();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete application');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleEditFromDrawer = (app) => {
    setShowDrawer(false);
    setSelectedApp(app);
    setShowAppModal(true);
  };

  const selectClass =
    'w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600';

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Applications
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Search, filter, update pipeline stages, and inspect status timelines.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedApp(null);
            setShowAppModal(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Application
        </button>
      </div>

      {/* Filter & Search Bar */}
      <section
        aria-label="Filter applications"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 mb-6 transition-colors"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-3 relative">
            <Search
              className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search company or role"
              placeholder="Search company or role..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="">All Statuses</option>
              {STATUS_LIST.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by job type"
              value={jobType}
              onChange={(e) => {
                setJobType(e.target.value);
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="">All Job Types</option>
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by work mode"
              value={workMode}
              onChange={(e) => {
                setWorkMode(e.target.value);
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="">All Work Modes</option>
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Sort applications"
              value={`${sortBy}-${order}`}
              onChange={(e) => {
                const [sb, ord] = e.target.value.split('-');
                setSortBy(sb);
                setOrder(ord);
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="appliedDate-desc">Applied (Newest)</option>
              <option value="appliedDate-asc">Applied (Oldest)</option>
              <option value="followUpDate-asc">Follow-Up (Earliest)</option>
              <option value="updatedAt-desc">Recently Updated</option>
            </select>
          </div>

          <div className="lg:col-span-1">
            <button
              type="button"
              onClick={handleClearFilters}
              className="w-full h-full px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              Clear
            </button>
          </div>
        </div>
      </section>

      {/* Applications Table Container */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden transition-colors">
        {loading ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 animate-pulse" aria-busy="true">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="px-6 py-4 flex items-center justify-between gap-4">
                <div className="space-y-2 w-1/3">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 dark:bg-slate-800/70 rounded w-1/2" />
                </div>
                <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-28" />
                <div className="h-4 bg-slate-100 dark:bg-slate-800/70 rounded w-24 hidden md:block" />
                <div className="h-4 bg-slate-100 dark:bg-slate-800/70 rounded w-20 hidden sm:block" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="py-12 px-6 text-center">
            <p className="text-base font-semibold text-red-700 dark:text-red-300">
              Unable to load applications
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              {error}
            </p>
            <button
              type="button"
              onClick={fetchApplications}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : applications.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {hasActiveFilters ? 'No matching applications found' : 'No applications yet'}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              {hasActiveFilters
                ? 'Try adjusting your search query or clearing one of the active filters.'
                : 'Add your first job or internship application to start tracking your pipeline.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Clear Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedApp(null);
                    setShowAppModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Add Application
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Mobile stacked list (zero horizontal overflow on 390px) */}
            <ul className="sm:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {applications.map((app) => (
                <li key={app._id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerApp(app);
                        setShowDrawer(true);
                      }}
                      className="text-left min-w-0"
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {app.role}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {app.company}
                        {app.location ? ` · ${app.location}` : ''}
                      </div>
                    </button>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {formatDate(app.appliedDate)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <select
                      aria-label={`Change status for ${app.role} at ${app.company}`}
                      value={app.status}
                      onChange={(e) => handleQuickStatusChange(app._id, e.target.value)}
                      className={`px-2.5 py-1.5 text-xs font-semibold border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                        STATUS_CONFIG[app.status]?.selectClass ||
                        'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 dark:bg-slate-800'
                      }`}
                    >
                      {STATUS_LIST.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>

                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`View ${app.role} at ${app.company}`}
                        onClick={() => {
                          setDrawerApp(app);
                          setShowDrawer(true);
                        }}
                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${app.role} at ${app.company}`}
                        onClick={() => {
                          setSelectedApp(app);
                          setShowAppModal(true);
                        }}
                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded-md"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${app.role} at ${app.company}`}
                        onClick={() => {
                          setAppToDelete(app);
                          setShowDeleteModal(true);
                        }}
                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 rounded-md"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Desktop & tablet high-density table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <th className="py-3 px-5">Company &amp; Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 hidden md:table-cell">Type &amp; Mode</th>
                    <th className="py-3 px-4">Applied</th>
                    <th className="py-3 px-4 hidden lg:table-cell">Follow-Up</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {applications.map((app) => (
                    <tr
                      key={app._id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerApp(app);
                            setShowDrawer(true);
                          }}
                          className="text-left group focus-visible:outline-none focus-visible:underline"
                        >
                          <div className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {app.role}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {app.company}
                            {app.location ? ` · ${app.location}` : ''}
                          </div>
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Change status for ${app.role} at ${app.company}`}
                          value={app.status}
                          onChange={(e) => handleQuickStatusChange(app._id, e.target.value)}
                          className={`px-2.5 py-1.5 text-xs font-semibold border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                            STATUS_CONFIG[app.status]?.selectClass ||
                            'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 dark:bg-slate-800'
                          }`}
                        >
                          {STATUS_LIST.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 hidden md:table-cell text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        <span>{app.jobType}</span>
                        <span className="mx-1.5 text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                        <span>{app.workMode}</span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDate(app.appliedDate)}
                      </td>
                      <td className="py-3.5 px-4 hidden lg:table-cell text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDate(app.followUpDate)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`View ${app.role} at ${app.company}`}
                            onClick={() => {
                              setDrawerApp(app);
                              setShowDrawer(true);
                            }}
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Edit ${app.role} at ${app.company}`}
                            onClick={() => {
                              setSelectedApp(app);
                              setShowAppModal(true);
                            }}
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded-md transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${app.role} at ${app.company}`}
                            onClick={() => {
                              setAppToDelete(app);
                              setShowDeleteModal(true);
                            }}
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 rounded-md transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Pagination Bar */}
      {meta.total > 0 && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <p className="font-mono tabular-nums">
            Showing {applications.length} of {meta.total}{' '}
            {meta.total === 1 ? 'application' : 'applications'}
          </p>

          {meta.totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Previous
              </button>
              <span className="px-2 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                Page {meta.page} of {meta.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modals & Drawer */}
      <ApplicationModal
        show={showAppModal}
        onHide={() => setShowAppModal(false)}
        onSuccess={fetchApplications}
        application={selectedApp}
      />

      <ApplicationDetailDrawer
        show={showDrawer}
        onHide={() => setShowDrawer(false)}
        application={drawerApp}
        onEdit={handleEditFromDrawer}
      />

      <ConfirmDeleteModal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
        applicationName={appToDelete ? `${appToDelete.role} at ${appToDelete.company}` : ''}
        loading={deleteLoading}
      />
    </main>
  );
};

export default ApplicationsPage;