import { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Form, Table, Button, Badge, Pagination, Spinner } from 'react-bootstrap';
import { toast } from 'react-hot-toast';
import { applicationsApi } from '../api/applications.api';
import useDebounce from '../hooks/useDebounce';
import { STATUS_CONFIG, formatDate } from '../utils/statusConfig';
import ApplicationModal from '../components/ApplicationModal';
import ApplicationDetailDrawer from '../components/ApplicationDetailDrawer';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { Eye, Edit, Trash2, Plus, Search } from 'lucide-react';

const ApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [status, setStatus] = useState('');
  const [jobType, setJobType] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [sortBy, setSortBy] = useState('appliedDate');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Modals state
  const [showAppModal, setShowAppModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [drawerApp, setDrawerApp] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [appToDelete, setAppToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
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
      toast.error(err.response?.data?.message || 'Failed to fetch applications');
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
      await applicationsApi.updateApplication(appId, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      fetchApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!appToDelete) return;
    setDeleteLoading(true);
    try {
      await applicationsApi.deleteApplication(appToDelete._id);
      toast.success('Application deleted successfully');
      setShowDeleteModal(false);
      setAppToDelete(null);
      fetchApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete application');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Applications Management</h2>
        <Button variant="primary" onClick={() => { setSelectedApp(null); setShowAppModal(true); }}>
          <Plus size={18} className="me-1" /> Add Application
        </Button>
      </div>

      {/* Filter Bar */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={3}>
              <Form.Group className="position-relative">
                <Form.Control
                  placeholder="Search company or role..."
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
                <option value="">All Statuses</option>
                {Object.keys(STATUS_CONFIG).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Form.Select>
            </Col>
            <Col md={2}>
              <Form.Select value={jobType} onChange={(e) => { setJobType(e.target.value); setPage(1); }}>
                <option value="">All Job Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
              </Form.Select>
            </Col>
            <Col md={2}>
              <Form.Select value={workMode} onChange={(e) => { setWorkMode(e.target.value); setPage(1); }}>
                <option value="">All Work Modes</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </Form.Select>
            </Col>
            <Col md={2}>
              <Form.Select value={`${sortBy}-${order}`} onChange={(e) => {
                const [sb, ord] = e.target.value.split('-');
                setSortBy(sb);
                setOrder(ord);
              }}>
                <option value="appliedDate-desc">Applied Date (Newest)</option>
                <option value="appliedDate-asc">Applied Date (Oldest)</option>
                <option value="followUpDate-asc">Follow-up (Earliest)</option>
              </Form.Select>
            </Col>
            <Col md={1} className="d-flex align-items-end">
              <Button variant="outline-secondary" className="w-100" onClick={handleClearFilters}>Clear</Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Table */}
      <Card>
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-5"><Spinner animation="border" /></div>
          ) : applications.length === 0 ? (
            <div className="text-center py-5 text-muted">No applications found matching criteria.</div>
          ) : (
            <Table responsive hover className="mb-0 align-middle">
              <thead>
                <tr>
                  <th>Company & Role</th>
                  <th>Status</th>
                  <th>Job Type</th>
                  <th>Applied Date</th>
                  <th>Follow-Up</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <div className="fw-bold">{app.role}</div>
                      <small className="text-muted">{app.company} {app.location && `• ${app.location}`}</small>
                    </td>
                    <td>
                      <Form.Select
                        size="sm"
                        value={app.status}
                        onChange={(e) => handleQuickStatusChange(app._id, e.target.value)}
                        className={`border-${STATUS_CONFIG[app.status]?.color} fw-bold`}
                        style={{ width: '130px' }}
                      >
                        {Object.keys(STATUS_CONFIG).map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </Form.Select>
                    </td>
                    <td><Badge bg="light" text="dark">{app.jobType} ({app.workMode})</Badge></td>
                    <td>{formatDate(app.appliedDate)}</td>
                    <td>{formatDate(app.followUpDate)}</td>
                    <td className="text-end">
                      <Button variant="link" size="sm" onClick={() => { setDrawerApp(app); setShowDrawer(true); }}><Eye size={16} /></Button>
                      <Button variant="link" size="sm" onClick={() => { setSelectedApp(app); setShowAppModal(true); }}><Edit size={16} /></Button>
                      <Button variant="link" size="sm" className="text-danger" onClick={() => { setAppToDelete(app); setShowDeleteModal(true); }}><Trash2 size={16} /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <small className="text-muted">Showing {applications.length} of {meta.total} results</small>
          <Pagination className="mb-0">
            <Pagination.Prev disabled={page === 1} onClick={() => setPage((p) => p - 1)} />
            <Pagination.Item active>{page} of {meta.totalPages}</Pagination.Item>
            <Pagination.Next disabled={page === meta.totalPages} onClick={() => setPage((p) => p + 1)} />
          </Pagination>
        </div>
      )}

      {/* Modals & Drawers */}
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
      />

      <ConfirmDeleteModal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
        applicationName={appToDelete ? `${appToDelete.role} at ${appToDelete.company}` : ''}
        loading={deleteLoading}
      />
    </Container>
  );
};

export default ApplicationsPage;