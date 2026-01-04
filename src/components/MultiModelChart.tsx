import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { DailyStats } from './MultiModelView';

interface MultiModelChartProps {
  data: DailyStats[];
  parameter: 'temperature' | 'precipitation' | 'wind';
  unit: string;
}

export const MultiModelChart: React.FC<MultiModelChartProps> = ({ data, parameter, unit }) => {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric'
    });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const date = new Date(label).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      });

      return (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-white mb-2">{date}</p>
          <div className="space-y-1">
            {payload.map((item: any) => (
              <div key={item.name} className="flex items-center gap-2 text-sm">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-gray-300">{item.name}:</span>
                <span className="text-white font-medium">
                  {typeof item.value === 'number' ? Math.round(item.value) : '-'}
                  {unit}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  const chartData = data.map(day => {
    if (parameter === 'temperature') {
      const retained = day.retained as { min: number; max: number };
      return {
        date: day.date,
        'Température max': retained.max,
        'Température min': retained.min
      };
    }
    return {
      date: day.date,
      'Valeur retenue': day.retained as number
    };
  });

  return (
    <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
      <div style={{ height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              stroke="#6B7280"
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
              interval={0}
              angle={-45}
              textAnchor="end"
            />
            <YAxis
              stroke="#6B7280"
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
              tickFormatter={(value) => `${Math.round(value)}${unit}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{
                paddingTop: '20px'
              }}
            />
            {parameter === 'temperature' ? (
              <>
                <Bar
                  dataKey="Température max"
                  fill="#EF4444"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="Température min"
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                />
              </>
            ) : (
              <Bar
                dataKey="Valeur retenue"
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};