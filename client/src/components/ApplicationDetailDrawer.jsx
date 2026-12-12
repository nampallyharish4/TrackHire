import { Offcanvas, Badge } from 'react-bootstrap';
import { STATUS_CONFIG, formatDate } from '../utils/statusConfig';
import { ExternalLink } from 'lucide-react';

const ApplicationDetailDrawer = ({ show, onHide, application }) => {
  if (!application) return null;

  return (
    <Offcanvas show={show} onHide={onHide} placement="end" style={{ width: '500px' }}>
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>{application.role} @ {application.company}</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        <div className="mb-4">
          <h5>Job Details</h5>
          <p><strong>Location:</strong> {application.location || 'N/A'}</p>
          <p><strong>Type:</strong> {application.jobType} | {application.workMode}</p>
          {application.jobUrl && (
            <a href={application.jobUrl} target="_blank" rel="noopener noreferrer">
              View Original Posting <ExternalLink size={14} />
            </a>
          )}
        </div>
        <hr />
        <h5>History</h5>
        <div className="timeline">
          {application.statusHistory?.slice().reverse().map((entry, idx) => (
            <div key={idx} className="mb-3 border-start ps-3">
              <Badge bg={STATUS_CONFIG[entry.status]?.color || 'secondary'}>{entry.status}</Badge>
              <small className="d-block text-muted">{formatDate(entry.changedAt)}</small>
              <p className="mb-0">{entry.note}</p>
            </div>
          ))}
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default ApplicationDetailDrawer;