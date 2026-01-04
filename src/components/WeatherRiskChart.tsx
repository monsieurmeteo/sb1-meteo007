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
import { CloudRain, CloudSnow, CloudLightning, CloudFog, Wind, Snowflake, Thermometer } from 'lucide-react';
import {
  getFrostProbability,
  getHeatProbability,
  getRainProbability,
  getFogProbability,
  getSnowProbability,
  getThunderProbability,
  getWindProbability
} from '../utils/weatherThresholds';

interface WeatherRiskChartProps {
  weatherData: WeatherData;
}

export const WeatherRiskChart: React.FC<WeatherRiskChartProps> = ({ weatherData }) => {
  const riskTypes = [
    { key: 'frost', label: 'Gel', color: '#60A5FA', icon: <Snowflake size={14} /> },
    { key: 'heat', label: 'Chaleur', color: '#F87171', icon: <Thermometer size={14} /> },
    { key: 'rain', label: 'Pluie', color: '#38BDF8', icon: <CloudRain size={14} /> },
    { key: 'thunder', label: 'Orage', color: '#FBBF24', icon: <CloudLightning size={14} /> },
    { key: 'snow', label: 'Neige', color: '#93C5FD', icon: <CloudSnow size={14} /> },
    { key: 'wind', label: 'Vent fort', color: '#A78BFA', icon: <Wind size={14} /> },
    { key: 'fog', label: 'Brouillard', color: '#9CA3AF', icon: <CloudFog size={14} /> }
  ];

  const calculateRiskData = () => {
    return weatherData.daily.time.map((date, index) => {
      const startHour = index * 24;
      const endHour = startHour + 24;
      
      const temps = weatherData.hourly.temperature_2m.slice(startHour, endHour);
      const precips = weatherData.hourly.precipitation.slice(startHour, endHour);
      const humidities = weatherData.hourly.relative_humidity_2m.slice(startHour, endHour);
      const winds = weatherData.hourly.windspeed_10m.slice(startHour, endHour);
      const codes = weatherData.hourly.weathercode.slice(startHour, endHour);
      const capes = weatherData.hourly.cape.slice(startHour, endHour);
      
      const tempMin = weatherData.daily.temperature_2m_min[index];
      const tempMax = weatherData.daily.temperature_2m_max[index];
      const baseRainProb = weatherData.daily.precipitation_probability_max[index];
      const snowfallSum = weatherData.daily.snowfall_sum[index];
      const maxWindGusts = weatherData.daily.windgusts_10m_max[index];
      const precipSum = weatherData.daily.precipitation_sum[index];
      
      const fogHours = codes.filter(code => code === 45 || code === 48).length;
      const snowHours = codes.filter(code => code >= 71 && code <= 77).length;
      
      const avgHumidity = humidities.reduce((a, b) => a + b, 0) / humidities.length;
      const avgWindSpeed = winds.reduce((a, b) => a + b, 0) / winds.length;
      const maxPrecip = Math.max(...precips);
      const maxCape = Math.max(...capes);
      const dominantCode = codes.sort((a, b) =>
        codes.filter(v => v === a).length - codes.filter(v => v === b).length
      ).pop() || 0;

      return {
        date,
        frost: getFrostProbability(tempMin),
        heat: getHeatProbability(tempMax),
        rain: getRainProbability(baseRainProb, maxPrecip, dominantCode),
        thunder: getThunderProbability(maxCape, avgHumidity, dominantCode, precipSum),
        snow: getSnowProbability(snowHours, maxPrecip, tempMin, dominantCode, snowfallSum),
        wind: getWindProbability(maxWindGusts),
        fog: getFogProbability(fogHours, avgHumidity, avgWindSpeed)
      };
    });
  };

  const chartData = calculateRiskData();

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

  const CustomRiskLabel = (props: any) => {
    const { x, y, width, value } = props;
    if (!value || value <= 0) return null;

    return (
      <g>
        {/* Cadre noir avec bordure rouge */}
        <rect
          x={x + width / 2 - 14}
          y={y - 18}
          width={28}
          height={12}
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
          fontSize="9"
          fontWeight="bold"
        >
          {Math.round(value)}%
        </text>
      </g>
    );
  };

  return (
    <div className="space-y-4">
      {riskTypes.map(risk => (
        <div key={risk.key} className="bg-gray-900 rounded-lg p-4 border border-gray-800">
          <div className="flex items-center gap-2 mb-4">
            {risk.icon}
            <h3 className="text-sm font-medium text-white">{risk.label}</h3>
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 25, right: 5, left: 0, bottom: 20 }}
              >
                <CartesianGrid stroke="#1F2937" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={<CustomTick />}
                  stroke="#4B5563"
                  height={20}
                  interval={0}
                />
                <YAxis
                  stroke="#4B5563"
                  tick={{ fontSize: 10, fill: '#9CA3AF' }}
                  tickCount={5}
                  domain={[0, 100]}
                  width={25}
                />
                <Bar
                  dataKey={risk.key}
                  fill={risk.color}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                >
                  <LabelList
                    dataKey={risk.key}
                    position="top"
                    content={<CustomRiskLabel />}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ))}
    </div>
  );
};

export default WeatherRiskChart;