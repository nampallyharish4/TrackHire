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
import { STATUS_CONFIG, STATUS_LIST } from '../utils/statusConfig';
import { useTheme } from '../context/ThemeContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const count = payload[0].value;
  return (
    <div className="bg-slate-900 dark:bg-slate-800 border border-slate-800 dark:border-slate-700 text-white text-xs rounded-md px-3 py-2 shadow-md">
      <p className="font-semibold">{label}</p>
      <p className="mt-0.5 text-slate-300 font-mono tabular-nums">
        {count} {count === 1 ? 'application' : 'applications'}
      </p>
    </div>
  );
};

const StatusChart = ({ stats }) => {
  const { isDark } = useTheme();

  if (!stats || !stats.statusBreakdown) return null;

  const data = STATUS_LIST.map((status) => ({
    status,
    count: stats.statusBreakdown[status] || 0,
  }));

  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const xTickFill = isDark ? '#94a3b8' : '#475569';
  const yTickFill = isDark ? '#94a3b8' : '#64748b';
  const axisStroke = isDark ? '#334155' : '#cbd5e1';
  const cursorFill = isDark ? 'rgba(148, 163, 184, 0.12)' : '#f1f5f9';

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 h-full flex flex-col transition-colors">
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Status Distribution
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Applications across all six pipeline stages
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {stats.totalApplications} total
        </span>
      </div>

      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
            <XAxis
              dataKey="status"
              tick={{ fill: xTickFill, fontSize: 12 }}
              axisLine={{ stroke: axisStroke }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: yTickFill, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: cursorFill }} />
            <Bar dataKey="count" radius={[5, 5, 0, 0]} maxBarSize={48}>
              {data.map((entry) => {
                const cfg = STATUS_CONFIG[entry.status];
                const barFill = isDark
                  ? cfg?.darkChartColor || '#3b82f6'
                  : cfg?.chartColor || '#2563eb';
                return <Cell key={`cell-${entry.status}`} fill={barFill} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default StatusChart;