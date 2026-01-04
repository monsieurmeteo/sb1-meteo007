import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  LabelList
} from 'recharts';
import { WeatherData } from '../types/weather';
import { Thermometer, CloudRain, Wind } from 'lucide-react';

interface WeatherChartProps {
  data: Array<{
    time: string;
    temperature: number;
    precipitation: number;
    windGusts: number;
  }>;
  weatherData: WeatherData;
}

export const WeatherChart: React.FC<WeatherChartProps> = ({ data, weatherData }) => {
  const CustomTick = (props: any) => {
    const { x, y, payload } = props;
    const date = new Date(payload.value);
    const dayNum = date.getDate();

    return (
      <g transform={`translate(${x},${y})`}>
        <text x={0} y={0} dy={12} textAnchor="middle" fill="#9CA3AF" fontSize="10">
          {dayNum}
        </text>
      </g>
    );
  };

  const CustomLabel = (props: any) => {
    const { x, y, value, width } = props;
    if (value === 0) return null;
    
    return (
      <g>
        {/* Cadre noir avec bordure rouge */}
        <rect
          x={x + width / 2 - 16}
          y={y - 20}
          width={32}
          height={14}
          fill="#000000"
          stroke="#EF4444"
          strokeWidth="1.5"
          rx="3"
        />
        {/* Texte de la valeur */}
        <text
          x={x + width / 2}
          y={y - 8}
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="10"
          fontWeight="bold"
        >
          {Math.round(value)}
        </text>
      </g>
    );
  };

  // Préparer les données pour inclure les températures minimales
  const tempData = weatherData.daily.time.map((time, index) => ({
    time,
    tempMax: weatherData.daily.temperature_2m_max[index],
    tempMin: weatherData.daily.temperature_2m_min[index]
  }));

  const commonProps = {
    data,
    margin: { top: 25, right: 5, left: 0, bottom: 20 },
  };

  const tempChartProps = {
    ...commonProps,
    data: tempData
  };

  return (
    <div className="space-y-4">
      {/* Graphique des températures maximales */}
      <div className="bg-gray-900 rounded-lg border border-gray-800">
        <div className="flex items-center gap-2 p-2">
          <Thermometer size={14} className="text-red-400" />
          <h3 className="text-[10px] font-medium text-gray-300">Températures maximales (°C)</h3>
        </div>
        <div className="h-[200px] pb-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart {...tempChartProps}>
              <CartesianGrid stroke="#1F2937" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                tick={<CustomTick />}
                stroke="#4B5563"
                height={20}
                interval={0}
              />
              <YAxis
                stroke="#4B5563"
                tick={{ fontSize: 10, fill: '#9CA3AF' }}
                tickCount={5}
                domain={['auto', 'auto']}
                width={25}
              />
              <Bar
                dataKey="tempMax"
                fill="#EF4444"
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              >
                <LabelList
                  dataKey="tempMax"
                  position="top"
                  content={<CustomLabel />}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Graphique des températures minimales */}
      <div className="bg-gray-900 rounded-lg border border-gray-800">
        <div className="flex items-center gap-2 p-2">
          <Thermometer size={14} className="text-blue-400" />
          <h3 className="text-[10px] font-medium text-gray-300">Températures minimales (°C)</h3>
        </div>
        <div className="h-[200px] pb-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart {...tempChartProps}>
              <CartesianGrid stroke="#1F2937" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                tick={<CustomTick />}
                stroke="#4B5563"
                height={20}
                interval={0}
              />
              <YAxis
                stroke="#4B5563"
                tick={{ fontSize: 10, fill: '#9CA3AF' }}
                tickCount={5}
                domain={['auto', 'auto']}
                width={25}
              />
              <Bar
                dataKey="tempMin"
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              >
                <LabelList
                  dataKey="tempMin"
                  position="top"
                  content={<CustomLabel />}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Graphique des précipitations */}
      <div className="bg-gray-900 rounded-lg border border-gray-800">
        <div className="flex items-center gap-2 p-2">
          <CloudRain size={14} className="text-blue-400" />
          <h3 className="text-[10px] font-medium text-gray-300">Précipitations (mm)</h3>
        </div>
        <div className="h-[200px] pb-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart {...commonProps}>
              <CartesianGrid stroke="#1F2937" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                tick={<CustomTick />}
                stroke="#4B5563"
                height={20}
                interval={0}
              />
              <YAxis
                stroke="#4B5563"
                tick={{ fontSize: 10, fill: '#9CA3AF' }}
                tickCount={5}
                domain={[0, 'auto']}
                width={25}
              />
              <Bar
                dataKey="precipitation"
                fill="#38BDF8"
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              >
                <LabelList
                  dataKey="precipitation"
                  position="top"
                  content={<CustomLabel />}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Graphique des rafales */}
      <div className="bg-gray-900 rounded-lg border border-gray-800">
        <div className="flex items-center gap-2 p-2">
          <Wind size={14} className="text-purple-400" />
          <h3 className="text-[10px] font-medium text-gray-300">Rafales (km/h)</h3>
        </div>
        <div className="h-[200px] pb-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart {...commonProps}>
              <CartesianGrid stroke="#1F2937" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                tick={<CustomTick />}
                stroke="#4B5563"
                height={20}
                interval={0}
              />
              <YAxis
                stroke="#4B5563"
                tick={{ fontSize: 10, fill: '#9CA3AF' }}
                tickCount={5}
                domain={[0, 'auto']}
                width={25}
              />
              <Bar
                dataKey="windGusts"
                fill="#A78BFA"
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              >
                <LabelList
                  dataKey="windGusts"
                  position="top"
                  content={<CustomLabel />}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};