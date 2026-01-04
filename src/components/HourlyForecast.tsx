import React from 'react';
import { WeatherIcon } from './WeatherIcon';
import { weatherCodes } from '../utils/weatherCodes';
import { WeatherData } from '../types/weather';

interface HourlyForecastProps {
  weatherData: WeatherData;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({ weatherData }) => {
  const now = new Date();
  const currentHourIndex = weatherData.hourly.time.findIndex(t => {
    const forecastTime = new Date(t);
    return forecastTime > now;
  });

  const nextHours = weatherData.hourly.time.slice(currentHourIndex, currentHourIndex + 48).map((t, index) => {
    const actualIndex = currentHourIndex + index;
    return {
      time: new Date(t),
      temp: weatherData.hourly.temperature_2m[actualIndex],
      precip: weatherData.hourly.precipitation[actualIndex],
      gusts: weatherData.hourly.windgusts_10m[actualIndex],
      code: weatherData.hourly.weathercode[actualIndex],
      probPrecip: weatherData.hourly.precipitation_probability[actualIndex]
    };
  });

  const groupedByDay = nextHours.reduce((acc, curr) => {
    const day = curr.time.toISOString().split('T')[0];
    if (!acc[day]) {
      acc[day] = [];
    }
    acc[day].push(curr);
    return acc;
  }, {} as Record<string, typeof nextHours>);

  const getPrecipitationColor = (value: number): string => {
    if (value === 0) return 'text-gray-400';
    if (value < 0.5) return 'text-blue-400';
    if (value < 2) return 'text-blue-400';
    if (value < 5) return 'text-yellow-400';
    if (value < 10) return 'text-orange-400';
    return 'text-red-400';
  };

  const getWindColor = (value: number): string => {
    if (value < 20) return 'text-gray-400';
    if (value < 40) return 'text-purple-400';
    if (value < 60) return 'text-purple-400';
    if (value < 80) return 'text-yellow-400';
    if (value < 100) return 'text-orange-400';
    return 'text-red-400';
  };

  const getTemperatureColor = (value: number): string => {
    if (value <= 0) return 'text-blue-400';
    if (value < 10) return 'text-cyan-400';
    if (value < 20) return 'text-green-400';
    if (value < 25) return 'text-yellow-400';
    if (value < 30) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-4">
      {Object.entries(groupedByDay).map(([date, hours]) => (
        <div key={date} className="bg-gray-900 rounded-lg border border-gray-800">
          <div className="flex items-center justify-between p-3 border-b border-gray-800">
            <h4 className="text-sm font-semibold text-white">
              {new Date(date).toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </h4>
            <span className="text-xs text-gray-400">
              {hours.length} heures
            </span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-px bg-gray-800">
            {hours.map((hour) => {
              const weather = weatherCodes[hour.code] || weatherCodes[0];
              return (
                <div
                  key={hour.time.toISOString()}
                  className="flex flex-col items-center p-2 bg-gray-900 hover:bg-gray-800/50 transition-colors duration-200"
                >
                  <span className="text-gray-300 text-[10px] font-medium">
                    {hour.time.toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <div className="my-1">
                    <WeatherIcon
                      icon={weather.icon}
                      size={20}
                    />
                  </div>
                  <span className="text-[10px] text-gray-400 text-center mb-1 h-8 line-clamp-2">
                    {weather.label}
                  </span>
                  <div className="px-2 py-1 rounded-lg bg-gray-800/50 border border-gray-700">
                    <span className={`font-bold text-sm ${getTemperatureColor(hour.temp)}`}>
                      {Math.round(hour.temp)}°
                    </span>
                  </div>
                  {hour.precip > 0 && (
                    <div className={`text-center text-[10px] mt-2 px-2 py-1 rounded-lg bg-gray-800/50 border border-gray-700 ${getPrecipitationColor(hour.precip)}`}>
                      {hour.precip.toFixed(1)}mm
                      {hour.probPrecip > 0 && (
                        <span className="text-gray-400 ml-1">
                          ({hour.probPrecip}%)
                        </span>
                      )}
                    </div>
                  )}
                  <div className={`text-center text-[10px] mt-2 px-2 py-1 rounded-lg bg-gray-800/50 border border-gray-700 ${getWindColor(hour.gusts)}`}>
                    {Math.round(hour.gusts)}km/h
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};