import { Card, Badge, Button, ListGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Calendar } from 'lucide-react';

const FollowUpPanel = ({ stats }) => {
  const navigate = useNavigate();

  if (!stats || !stats.followUps) return null;

  const { overdue = 0, upcoming = [] } = stats.followUps;

  return (
    <Card className="mb-4">
      <Card.Header className="bg-white fw-bold d-flex justify-content-between align-items-center">
        <span>Follow-Up Reminders</span>
        {overdue > 0 && (
          <Badge bg="danger" className="d-flex align-items-center gap-1">
            <AlertCircle size={14} /> {overdue} Overdue
          </Badge>
        )}
      </Card.Header>
      <Card.Body>
        {upcoming.length === 0 ? (
          <p className="text-muted mb-0">No upcoming follow-ups for the next 3 days.</p>
        ) : (
          <ListGroup variant="flush">
            {upcoming.map((item) => (
              <ListGroup.Item
                key={item._id}
                className="d-flex justify-content-between align-items-center px-0 py-2"
              >
                <div>
                  <div className="fw-bold">{item.role} at {item.company}</div>
                  <div className="text-muted small d-flex align-items-center gap-1">
                    <Calendar size={12} />
                    {new Date(item.followUpDate).toLocaleDateString()}
                    <Badge bg="secondary" className="ms-2">{item.status}</Badge>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline-primary"
                  onClick={() => navigate('/applications')}
                >
                  View
                </Button>
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}
      </Card.Body>
    </Card>
  );
};

export default FollowUpPanel;