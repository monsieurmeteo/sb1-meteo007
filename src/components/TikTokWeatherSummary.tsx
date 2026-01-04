import React from 'react';
import { WeatherData } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';
import { weatherCodes } from '../utils/weatherCodes';
import { Sun, Wind, CloudRain } from 'lucide-react';

interface TikTokWeatherSummaryProps {
  weatherData: WeatherData;
}

export const TikTokWeatherSummary: React.FC<TikTokWeatherSummaryProps> = ({ weatherData }) => {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric'
    });
  };

  // Calculer les statistiques de vent
  const maxWindGusts = Math.max(...weatherData.daily.windgusts_10m_max);
  const avgWindGusts = Math.round(
    weatherData.daily.windgusts_10m_max.reduce((a, b) => a + b, 0) / 
    weatherData.daily.windgusts_10m_max.length
  );

  return (
    <div className="w-full max-w-[400px] mx-auto bg-black min-h-screen text-white p-4">
      {/* En-tête */}
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold mb-2">Météo 15 jours</h1>
        <div className="flex items-center justify-center gap-2">
          <span className="text-sm opacity-80">Paris</span>
          <span className="w-1 h-1 rounded-full bg-white/50" />
          <span className="text-sm opacity-80">France</span>
        </div>
      </div>

      {/* Stats principales */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
          <div className="flex flex-col items-center">
            <Sun className="text-yellow-400 mb-2" size={24} />
            <span className="text-2xl font-bold">
              {Math.round(Math.max(...weatherData.daily.temperature_2m_max))}°
            </span>
            <span className="text-xs opacity-60">Max</span>
          </div>
        </div>
        <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
          <div className="flex flex-col items-center">
            <Wind className="text-blue-400 mb-2" size={24} />
            <div className="flex flex-col items-center">
              <span className="text-xs opacity-60">Rafales</span>
              <span className="text-3xl font-bold text-blue-400">{Math.round(maxWindGusts)}</span>
              <span className="text-xs opacity-60">km/h</span>
            </div>
          </div>
        </div>
        <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
          <div className="flex flex-col items-center">
            <CloudRain className="text-sky-400 mb-2" size={24} />
            <span className="text-2xl font-bold">
              {Math.round(weatherData.daily.precipitation_sum.reduce((a, b) => a + b, 0))}
            </span>
            <span className="text-xs opacity-60">mm</span>
          </div>
        </div>
      </div>

      {/* Liste des jours */}
      <div className="space-y-2">
        {weatherData.daily.time.map((date, index) => {
          const temp = weatherData.daily.temperature_2m_max[index];
          const tempMin = weatherData.daily.temperature_2m_min[index];
          const precip = weatherData.daily.precipitation_sum[index];
          const wind = weatherData.daily.windgusts_10m_max[index];
          const code = weatherData.hourly.weathercode[index * 24];
          const weather = weatherCodes[code];

          return (
            <div 
              key={date}
              className="flex items-center bg-white/5 rounded-2xl p-3 backdrop-blur-sm"
            >
              {/* Date */}
              <div className="w-16 text-center">
                <span className="text-sm font-medium">{formatDate(date)}</span>
              </div>

              {/* Icône */}
              <div className="w-12 flex justify-center">
                <WeatherIcon icon={weather.icon} size={24} />
              </div>

              {/* Températures */}
              <div className="flex-1 flex items-baseline justify-center gap-2">
                <span className="text-lg font-bold text-red-400">{Math.round(temp)}°</span>
                <span className="text-sm text-blue-400">{Math.round(tempMin)}°</span>
              </div>

              {/* Précipitations et vent */}
              <div className="flex items-center gap-3">
                {precip > 0 && (
                  <div className="flex items-center gap-1">
                    <CloudRain size={14} className="text-sky-400" />
                    <span className="text-xs">{Math.round(precip)}mm</span>
                  </div>
                )}
                {wind > 30 && (
                  <div className="flex items-center gap-1">
                    <Wind size={14} className="text-blue-400" />
                    <span className="text-xs">{Math.round(wind)}km/h</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Watermark */}
      <div className="mt-6 text-center opacity-60">
        <p className="text-xs">@monsieur_meteo</p>
      </div>
    </div>
  );
};