import React from 'react';
import { WeatherData } from '../types/weather';
import { ITNChart } from './ITNChart';
import { WeatherChart } from './WeatherChart';

interface WeatherDetailedChartsProps {
  weatherData: WeatherData;
}

export const WeatherDetailedCharts: React.FC<WeatherDetailedChartsProps> = ({ weatherData }) => {
  // Préparer les données pour le WeatherChart
  const chartData = weatherData.daily.time.map((time, index) => ({
    time,
    temperature: weatherData.daily.temperature_2m_max[index],
    precipitation: weatherData.daily.precipitation_sum[index],
    windGusts: weatherData.daily.windgusts_10m_max[index],
  }));

  return (
    <div className="space-y-4">
      {/* Graphique ITN */}
      <ITNChart />

      {/* Graphique des températures, précipitations et rafales */}
      <WeatherChart
        data={chartData}
        weatherData={weatherData}
      />
    </div>
  );
};

export default WeatherDetailedCharts;