import React, { useState } from 'react';
import { Droplets, Wind, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { weatherCodes } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';
import { WeatherData } from '../types/weather';
import { WeatherMetrics } from './WeatherMetrics';
import { getAlertLevel, getAlertClass, shouldAnimate } from '../utils/weatherThresholds';
import { exportWeatherData, exportAllCitiesWeather, exportMajorCitiesWeather } from '../utils/exportData';

interface WeatherCardProps {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitation: number;
  windGusts: number;
  weatherCode: number;
  weatherData: WeatherData;
  dayIndex: number;
  selectedCity?: { name: string; postalCode: string; };
}

export const WeatherCard: React.FC<WeatherCardProps> = ({
  date,
  tempMax,
  tempMin,
  precipitation,
  windGusts,
  weatherCode,
  weatherData,
  dayIndex,
  selectedCity
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const formattedDate = new Date(date).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const weather = weatherCodes[weatherCode] || weatherCodes[0];
  const isToday = new Date(date).toDateString() === new Date().toDateString();

  const handleExportSingle = async () => {
    if (!selectedCity) return;
    try {
      setExportError(null);
      await exportWeatherData(weatherData, selectedCity.name);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Erreur lors de l\'export');
    }
  };

  const handleExportAll = async () => {
    try {
      setIsExporting(true);
      setExportError(null);
      await exportAllCitiesWeather();
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Erreur lors de l\'export');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportMajorCities = async () => {
    try {
      setIsExporting(true);
      setExportError(null);
      await exportMajorCitiesWeather();
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Erreur lors de l\'export');
    } finally {
      setIsExporting(false);
    }
  };

  // Déterminer les niveaux d'alerte
  const tempMaxLevel = getAlertLevel(tempMax);
  const tempMinLevel = getAlertLevel(tempMin);
  const precipLevel = getAlertLevel(precipitation);
  const windLevel = getAlertLevel(windGusts);

  return (
    <div className={`bg-gray-900 rounded-lg border ${
      isToday ? 'border-blue-500 shadow-lg shadow-blue-500/20' : 'border-gray-800'
    } hover:border-gray-700 transition-all duration-200`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-2 text-left flex items-center"
      >
        <div className="flex-1 flex items-center gap-2">
          <div className="flex-shrink-0">
            <WeatherIcon icon={weather.icon} size={32} />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-semibold text-white text-sm truncate">
                {formattedDate}
              </p>
              {isToday && (
                <span className="px-1.5 py-0.5 bg-blue-500/20 text-blue-400 text-[10px] rounded-full whitespace-nowrap">
                  Aujourd'hui
                </span>
              )}
            </div>
            <p className="text-[10px] text-gray-400 mt-0.5 truncate">{weather.label}</p>
            
            <div className="flex gap-3 mt-1">
              {precipitation > 0 && (
                <div className="flex items-center gap-1">
                  <Droplets size={12} className="text-blue-400" />
                  <div className={`inline-block px-1.5 py-0.5 rounded-lg ${getAlertClass(precipLevel)}`}>
                    <span className={`text-xs text-blue-400 ${shouldAnimate(precipitation) ? 'probability-value-animated' : ''}`}>
                      {precipitation < 1 ? precipitation.toFixed(1) : Math.round(precipitation)}
                      <span className="text-[10px] text-gray-500 ml-0.5">mm</span>
                    </span>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Wind size={12} className="text-purple-400" />
                <div className={`inline-block px-1.5 py-0.5 rounded-lg ${getAlertClass(windLevel)}`}>
                  <span className={`text-xs text-purple-400 ${shouldAnimate(windGusts) ? 'probability-value-animated' : ''}`}>
                    {Math.round(windGusts)}
                    <span className="text-[10px] text-gray-500 ml-0.5">km/h</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right space-y-0.5">
            <div className="flex items-center justify-end gap-1">
              <span className="text-[10px] text-gray-500">max</span>
              <div className={`inline-block px-1.5 py-0.5 rounded-lg ${getAlertClass(tempMaxLevel)}`}>
                <span className={`text-base font-bold text-red-400 ${shouldAnimate(tempMax) ? 'probability-value-animated' : ''}`}>
                  {Math.round(tempMax)}°
                </span>
              </div>
            </div>
            <div className="flex items-center justify-end gap-1">
              <span className="text-[10px] text-gray-500">min</span>
              <div className={`inline-block px-1.5 py-0.5 rounded-lg ${getAlertClass(tempMinLevel)}`}>
                <span className={`text-base font-bold text-blue-400 ${shouldAnimate(tempMin) ? 'probability-value-animated' : ''}`}>
                  {Math.round(tempMin)}°
                </span>
              </div>
            </div>
          </div>
          {isExpanded ? (
            <ChevronUp size={16} className="text-gray-400" />
          ) : (
            <ChevronDown size={16} className="text-gray-400" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-gray-800">
          <WeatherMetrics
            weatherData={{
              ...weatherData,
              daily: {
                ...weatherData.daily,
                time: [date],
                temperature_2m_max: [tempMax],
                temperature_2m_min: [tempMin],
                apparent_temperature_max: [weatherData.daily.apparent_temperature_max[dayIndex]],
                apparent_temperature_min: [weatherData.daily.apparent_temperature_min[dayIndex]],
                precipitation_sum: [precipitation],
                precipitation_hours: [weatherData.daily.precipitation_hours[dayIndex]],
                precipitation_probability_max: [weatherData.daily.precipitation_probability_max[dayIndex]],
                windspeed_10m_max: [weatherData.daily.windspeed_10m_max[dayIndex]],
                windgusts_10m_max: [windGusts],
                winddirection_10m_dominant: [weatherData.daily.winddirection_10m_dominant[dayIndex]],
                shortwave_radiation_sum: [weatherData.daily.shortwave_radiation_sum[dayIndex]],
                snowfall_sum: [weatherData.daily.snowfall_sum[dayIndex]],
                sunrise: [weatherData.daily.sunrise[dayIndex]],
                sunset: [weatherData.daily.sunset[dayIndex]],
                daylight_duration: [weather.daily.daylight_duration[dayIndex]],
                sunshine_duration: [weatherData.daily.sunshine_duration[dayIndex]]
              }
            }}
          />
          {isToday && selectedCity && (
            <div className="p-3 space-y-2">
              <button
                onClick={handleExportSingle}
                className="w-full flex items-center justify-center gap-2 text-blue-400 hover:text-blue-300 transition-colors duration-200 bg-gray-800/50 rounded-lg py-2"
              >
                <Download size={16} />
                <span className="text-sm font-medium">Exporter les données des 15 jours</span>
              </button>
              <button
                onClick={handleExportMajorCities}
                className="w-full flex items-center justify-center gap-2 text-yellow-400 hover:text-yellow-300 transition-colors duration-200 bg-gray-800/50 rounded-lg py-2"
              >
                <Download size={16} />
                <span className="text-sm font-medium">Exporter les villes principales</span>
              </button>
              <button
                onClick={handleExportAll}
                disabled={isExporting}
                className="w-full flex items-center justify-center gap-2 text-purple-400 hover:text-purple-300 transition-colors duration-200 bg-gray-800/50 rounded-lg py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download size={16} />
                <span className="text-sm font-medium">
                  {isExporting ? 'Export en cours...' : 'Exporter toutes les communes'}
                </span>
              </button>
              {exportError && (
                <div className="text-xs text-red-400 text-center">
                  {exportError}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WeatherCard;