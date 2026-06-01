import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '../../lib/utils';
import Skeleton from '../ui/Skeleton';

export default function RevenueChart({ data = [], type = 'line', isLoading }) {
  if (isLoading) return <Skeleton variant="card" count={1} className="h-64" />;

  if (!data?.length) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500 bg-gray-50 rounded-xl">
        Aucune donnée sur cette période
      </div>
    );
  }

  const Chart = type === 'bar' ? BarChart : LineChart;
  const DataComponent = type === 'bar' ? Bar : Line;

  return (
    <ResponsiveContainer width="100%" height={280}>
      <Chart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis tickFormatter={(v) => formatCurrency(v).replace(' F', '')} tick={{ fontSize: 12 }} />
        <Tooltip formatter={(v) => formatCurrency(v)} labelFormatter={(l) => l} />
        <DataComponent
          type="monotone"
          dataKey="amount"
          stroke="#FF6B6B"
          fill="#FF6B6B"
          strokeWidth={2}
          dot={{ r: 4 }}
        />
      </Chart>
    </ResponsiveContainer>
  );
}
