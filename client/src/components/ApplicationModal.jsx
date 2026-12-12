import { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { applicationsApi } from '../api/applications.api';

const ApplicationModal = ({ show, onHide, onSuccess, application = null }) => {
  const isEditMode = !!application;
  const [formData, setFormData] = useState({
    company: '', role: '', jobUrl: '', location: '',
    jobType: 'Full-time', workMode: 'On-site', status: 'Applied',
    appliedDate: new Date().toISOString().split('T')[0],
    followUpDate: '', salaryRange: '', source: '',
    resumeVersion: '', notes: '', statusNote: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (application) {
      setFormData({
        ...application,
        appliedDate: application.appliedDate ? new Date(application.appliedDate).toISOString().split('T')[0] : '',
        followUpDate: application.followUpDate ? new Date(application.followUpDate).toISOString().split('T')[0] : '',
        statusNote: ''
      });
    } else {
      setFormData({
        company: '', role: '', jobUrl: '', location: '',
        jobType: 'Full-time', workMode: 'On-site', status: 'Applied',
        appliedDate: new Date().toISOString().split('T')[0],
        followUpDate: '', salaryRange: '', source: '',
        resumeVersion: '', notes: '', statusNote: ''
      });
    }
  }, [application, show]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEditMode) {
        await applicationsApi.updateApplication(application._id, formData);
      } else {
        await applicationsApi.createApplication(formData);
      }
      onSuccess();
      onHide();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save application');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>{isEditMode ? 'Edit Application' : 'Add New Application'}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <div className="row g-3">
            <Form.Group className="col-md-6"><Form.Label>Company *</Form.Label><Form.Control required name="company" value={formData.company} onChange={handleChange} /></Form.Group>
            <Form.Group className="col-md-6"><Form.Label>Role *</Form.Label><Form.Control required name="role" value={formData.role} onChange={handleChange} /></Form.Group>
            <Form.Group className="col-md-6"><Form.Label>Job URL</Form.Label><Form.Control name="jobUrl" type="url" value={formData.jobUrl} onChange={handleChange} /></Form.Group>
            <Form.Group className="col-md-6"><Form.Label>Location</Form.Label><Form.Control name="location" value={formData.location} onChange={handleChange} /></Form.Group>
            <Form.Group className="col-md-4"><Form.Label>Job Type</Form.Label><Form.Select name="jobType" value={formData.jobType} onChange={handleChange}>
              <option value="Full-time">Full-time</option><option value="Part-time">Part-time</option><option value="Contract">Contract</option>
            </Form.Select></Form.Group>
            <Form.Group className="col-md-4"><Form.Label>Work Mode</Form.Label><Form.Select name="workMode" value={formData.workMode} onChange={handleChange}>
              <option value="On-site">On-site</option><option value="Hybrid">Hybrid</option><option value="Remote">Remote</option>
            </Form.Select></Form.Group>
            <Form.Group className="col-md-4"><Form.Label>Status</Form.Label><Form.Select name="status" value={formData.status} onChange={handleChange}>
              {['Saved', 'Applied', 'Assessment', 'Interviewing', 'Offer', 'Rejected'].map(s => <option key={s} value={s}>{s}</option>)}
            </Form.Select></Form.Group>
            {isEditMode && <Form.Group className="col-12"><Form.Label>Status Change Note</Form.Label><Form.Control name="statusNote" value={formData.statusNote} onChange={handleChange} /></Form.Group>}
            <Form.Group className="col-md-6"><Form.Label>Applied Date</Form.Label><Form.Control type="date" name="appliedDate" value={formData.appliedDate} onChange={handleChange} /></Form.Group>
            <Form.Group className="col-md-6"><Form.Label>Follow-Up Date</Form.Label><Form.Control type="date" name="followUpDate" value={formData.followUpDate} onChange={handleChange} /></Form.Group>
            <Form.Group className="col-12"><Form.Label>Notes</Form.Label><Form.Control as="textarea" rows={3} name="notes" value={formData.notes} onChange={handleChange} /></Form.Group>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default ApplicationModal;