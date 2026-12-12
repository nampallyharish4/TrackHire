import { useEffect, useState, useCallback } from 'react';
import { Plus, RefreshCw, Briefcase } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { applicationsApi } from '../api/applications.api';
import StatsCards from '../components/StatsCards';
import StatusChart from '../components/StatusChart';
import FollowUpPanel from '../components/FollowUpPanel';
import ApplicationModal from '../components/ApplicationModal';
import ApplicationDetailDrawer from '../components/ApplicationDetailDrawer';

const DashboardSkeleton = () => (
  <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading dashboard">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {Array.from({ length: 5 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 h-28"
        >
          <div className="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="h-8 w-14 bg-slate-200 dark:bg-slate-800 rounded mt-3" />
          <div className="h-2.5 w-32 bg-slate-100 dark:bg-slate-800/70 rounded mt-3" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 h-96" />
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 h-96" />
    </div>
  </div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [drawerApp, setDrawerApp] = useState(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [busyFollowUpId, setBusyFollowUpId] = useState(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationsApi.getApplicationStats();
      setStats(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard analytics. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadStats();
    }
  }, [user, loadStats]);

  const fetchApplicationById = async (appId, onLoaded) => {
    try {
      const res = await applicationsApi.getApplicationById(appId);
      onLoaded(res.data.application);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load application details');
    }
  };

  const handleViewApplication = (appId) => {
    fetchApplicationById(appId, (app) => {
      setDrawerApp(app);
      setShowDrawer(true);
    });
  };

  const handleRescheduleFollowUp = (item) => {
    setBusyFollowUpId(item._id);
    fetchApplicationById(item._id, (app) => {
      setEditingApp(app);
      setShowModal(true);
    }).finally(() => {
      setBusyFollowUpId(null);
    });
  };

  const handleMarkFollowedUp = async (item) => {
    setBusyFollowUpId(item._id);
    try {
      await applicationsApi.updateApplication(item._id, { followUpDate: '' });
      toast.success('Follow-up marked as complete');
      await loadStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update follow-up');
    } finally {
      setBusyFollowUpId(null);
    }
  };

  const handleEditFromDrawer = (app) => {
    setShowDrawer(false);
    setEditingApp(app);
    setShowModal(true);
  };

  if (!user) return null;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Dashboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Track your active job search pipeline, response rate, and follow-up schedule.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingApp(null);
            setShowModal(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Application
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && <DashboardSkeleton />}

      {/* Error State with Retry */}
      {!loading && error && (
        <div
          role="alert"
          className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <p className="text-sm font-semibold text-red-800 dark:text-red-300">
              Unable to load dashboard
            </p>
            <p className="text-sm text-red-700 dark:text-red-400 mt-0.5">{error}</p>
          </div>
          <button
            type="button"
            onClick={loadStats}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-red-800 dark:text-red-300 bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900 rounded-md hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && stats && stats.totalApplications === 0 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-16 px-6 text-center transition-colors">
          <div className="w-12 h-12 mx-auto rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 mb-4">
            <Briefcase className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Add your first job application
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Start logging companies, roles, and follow-up dates to unlock pipeline analytics and
            automatic status history tracking.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setShowModal(true);
            }}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Application
          </button>
        </section>
      )}

      {/* Populated Dashboard */}
      {!loading && !error && stats && stats.totalApplications > 0 && (
        <>
          <StatsCards stats={stats} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7">
              <StatusChart stats={stats} />
            </div>
            <div className="lg:col-span-5">
              <FollowUpPanel
                stats={stats}
                busyId={busyFollowUpId}
                onViewApplication={handleViewApplication}
                onMarkFollowedUp={handleMarkFollowedUp}
                onReschedule={handleRescheduleFollowUp}
              />
            </div>
          </div>
        </>
      )}

      {/* Create / Edit Modal */}
      <ApplicationModal
        show={showModal}
        onHide={() => setShowModal(false)}
        onSuccess={() => {
          loadStats();
        }}
        application={editingApp}
      />

      {/* Detail Drawer */}
      <ApplicationDetailDrawer
        show={showDrawer}
        onHide={() => setShowDrawer(false)}
        application={drawerApp}
        onEdit={handleEditFromDrawer}
      />
    </main>
  );
};

export default DashboardPage;