import { Card, Row, Col } from 'react-bootstrap';
import { Briefcase, Activity, CalendarCheck, CheckCircle2, TrendingUp } from 'lucide-react';

const StatsCards = ({ stats }) => {
  if (!stats) return null;

  const {
    totalApplications = 0,
    activeApplications = 0,
    statusBreakdown = {},
    responseRate = 0,
  } = stats;

  const cards = [
    {
      title: 'Total Applications',
      value: totalApplications,
      icon: Briefcase,
      color: 'bg-primary text-white',
    },
    {
      title: 'Active Pipeline',
      value: activeApplications,
      icon: Activity,
      color: 'bg-info text-white',
    },
    {
      title: 'Interviews',
      value: statusBreakdown.Interviewing || 0,
      icon: CalendarCheck,
      color: 'bg-warning text-dark',
    },
    {
      title: 'Offers',
      value: statusBreakdown.Offer || 0,
      icon: CheckCircle2,
      color: 'bg-success text-white',
    },
    {
      title: 'Response Rate',
      value: `${responseRate}%`,
      icon: TrendingUp,
      color: 'bg-secondary text-white',
    },
  ];

  return (
    <Row className="g-3 mb-4">
      {cards.map((card, idx) => {
        const IconComponent = card.icon;
        return (
          <Col key={idx} xs={12} sm={6} md={4} lg={2.4}>
            <Card className={`h-100 ${card.color}`}>
              <Card.Body className="d-flex align-items-center justify-content-between">
                <div>
                  <h6 className="card-subtitle mb-2 opacity-75">{card.title}</h6>
                  <h3 className="card-title mb-0 fw-bold">{card.value}</h3>
                </div>
                <IconComponent size={28} className="opacity-75" />
              </Card.Body>
            </Card>
          </Col>
        );
      })}
    </Row>
  );
};

export default StatsCards;