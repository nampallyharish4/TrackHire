import { Card } from 'react-bootstrap';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const STATUS_COLORS = {
  Saved: '#6c757d',
  Applied: '#0d6efd',
  Assessment: '#6f42c1',
  Interviewing: '#ffc107',
  Offer: '#198754',
  Rejected: '#dc3545',
};

const StatusChart = ({ stats }) => {
  if (!stats || !stats.statusBreakdown) return null;

  const data = Object.entries(stats.statusBreakdown).map(([status, count]) => ({
    status,
    count,
  }));

  return (
    <Card className="mb-4">
      <Card.Header className="bg-white fw-bold">Application Status Breakdown</Card.Header>
      <Card.Body style={{ height: '300px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="status" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" name="Applications">
              {data.map((entry) => (
                <Cell key={`cell-${entry.status}`} fill={STATUS_COLORS[entry.status] || '#0d6efd'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card.Body>
    </Card>
  );
};

export default StatusChart;