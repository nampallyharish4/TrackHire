import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert } from 'react-bootstrap';
import { PlusCircle, RefreshCw, Briefcase } from 'lucide-react';
import { applicationsApi } from '../api/applications.api';
import StatsCards from '../components/StatsCards';
import StatusChart from '../components/StatusChart';
import FollowUpPanel from '../components/FollowUpPanel';
import AddApplicationModal from '../components/AddApplicationModal';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    if (user) {
      loadStats();
    }
  }, [user]);

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationsApi.getApplicationStats();
      setStats(response.data);
    } catch (err) {
      console.error('Failed to load stats:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <Container className="py-4">
      {/* Header with Title and Add CTA */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Dashboard</h2>
          <p className="text-muted mb-0">Overview of your job search progress</p>
        </div>
        <Button
          variant="primary"
          className="d-flex align-items-center gap-2"
          onClick={() => setShowAddModal(true)}
        >
          <PlusCircle size={18} />
          <span>+ Add Application</span>
        </Button>
      </div>

      {/* Skeleton Loading State */}
      {loading && (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" role="status" className="mb-3">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="text-muted">Fetching your application stats...</p>
        </div>
      )}

      {/* Error State with Retry */}
      {!loading && error && (
        <Alert variant="danger" className="d-flex justify-content-between align-items-center my-4">
          <div>
            <strong>Error:</strong> {error}
          </div>
          <Button
            variant="outline-danger"
            size="sm"
            className="d-flex align-items-center gap-1"
            onClick={loadStats}
          >
            <RefreshCw size={14} /> Retry
          </Button>
        </Alert>
      )}

      {/* Empty State */}
      {!loading && !error && stats && stats.totalApplications === 0 && (
        <Card className="text-center py-5 my-4 border-dashed">
          <Card.Body>
            <Briefcase size={48} className="text-muted mb-3" />
            <h4>No Applications Yet</h4>
            <p className="text-muted mb-4">
              Add your first job application to start tracking your interviews, offers, and progress!
            </p>
            <Button variant="primary" onClick={() => setShowAddModal(true)}>
              + Add Your First Application
            </Button>
          </Card.Body>
        </Card>
      )}

      {/* Dashboard Stats & Panels */}
      {!loading && !error && stats && stats.totalApplications > 0 && (
        <>
          <StatsCards stats={stats} />
          <Row>
            <Col lg={7} className="mb-4">
              <StatusChart stats={stats} />
            </Col>
            <Col lg={5} className="mb-4">
              <FollowUpPanel stats={stats} />
            </Col>
          </Row>
        </>
      )}

      {/* Add Application Modal */}
      <AddApplicationModal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        onSuccess={loadStats}
      />
    </Container>
  );
};

export default DashboardPage;