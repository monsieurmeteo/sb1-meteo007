import React from 'react';
import { WeatherData } from '../types/weather';
import { AlertTriangle, Umbrella, Wind, Sun } from 'lucide-react';
import { weatherCodes } from '../utils/weatherCodes';

interface WeatherSummaryProps {
  weatherData: WeatherData;
}

export const WeatherSummary: React.FC<WeatherSummaryProps> = ({ weatherData }) => {
  const formatDay = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  };

  // Trouver les indices des valeurs extrêmes
  const maxTempIndex = weatherData.daily.temperature_2m_max.indexOf(
    Math.max(...weatherData.daily.temperature_2m_max)
  );
  const minTempIndex = weatherData.daily.temperature_2m_min.indexOf(
    Math.min(...weatherData.daily.temperature_2m_min)
  );
  const maxWindIndex = weatherData.daily.windgusts_10m_max.indexOf(
    Math.max(...weatherData.daily.windgusts_10m_max)
  );
  const maxPrecipIndex = weatherData.daily.precipitation_sum.indexOf(
    Math.max(...weatherData.daily.precipitation_sum)
  );

  // Vérifier si c'est le jour actuel
  const isCurrentDay = new Date(weatherData.daily.time[0]).toDateString() === new Date().toDateString();

  // Vérifier les conditions actuelles pour les alertes
  const getCurrentAlert = () => {
    const currentTemp = weatherData.current.temperature;
    const currentWindspeed = weatherData.current.windspeed;
    const currentCode = weatherData.current.weathercode;
    const currentPrecip = weatherData.current.precipitation;

    if (currentWindspeed > 80) {
      return {
        type: 'danger',
        icon: <Wind className="text-red-400" size={16} />,
        title: 'VENTS VIOLENTS',
        message: `Rafales de ${Math.round(currentWindspeed)} km/h`,
        color: 'text-red-400',
        emoji: '🌪️'
      };
    }

    if (currentTemp > 35) {
      return {
        type: 'danger',
        icon: <Sun className="text-red-400" size={16} />,
        title: 'CHALEUR EXTRÊME',
        message: `Température de ${Math.round(currentTemp)}°C`,
        color: 'text-red-400',
        emoji: '🌡️'
      };
    }

    if (currentTemp < 0) {
      return {
        type: 'warning',
        icon: <AlertTriangle className="text-orange-400" size={16} />,
        title: 'RISQUE DE GEL',
        message: `Température de ${Math.round(currentTemp)}°C`,
        color: 'text-orange-400',
        emoji: '❄️'
      };
    }

    if (currentCode >= 95) {
      return {
        type: 'danger',
        icon: <AlertTriangle className="text-red-400" size={16} />,
        title: 'ORAGES VIOLENTS',
        message: weatherCodes[currentCode].label,
        color: 'text-red-400',
        emoji: '⛈️'
      };
    }

    if (currentPrecip > 20) {
      return {
        type: 'warning',
        icon: <Umbrella className="text-orange-400" size={16} />,
        title: 'FORTES PLUIES',
        message: `${Math.round(currentPrecip)} mm/h`,
        color: 'text-orange-400',
        emoji: '🌧️'
      };
    }

    return null;
  };

  const currentAlert = getCurrentAlert();

  return (
    <div className="grid grid-cols-2 gap-2">
      {/* Carte de température */}
      <div className="bg-black/40 backdrop-blur-sm rounded-lg p-2">
        <div className="flex items-start gap-2">
          <Sun className="text-red-400" size={16} />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-400 mb-1">Température</p>
            <div className="space-y-2">
              <div>
                <span className="text-base font-bold text-red-400">MAXI</span>
                <div className="flex flex-col">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold text-red-400 tabular-nums">
                      {Math.round(Math.max(...weatherData.daily.temperature_2m_max))}
                    </span>
                    <span className="text-lg text-red-400 ml-0.5">°C</span>
                  </div>
                </div>
              </div>
              <div>
                <span className="text-base font-bold text-blue-400">MINI</span>
                <div className="flex flex-col">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold text-blue-400 tabular-nums">
                      {Math.round(Math.min(...weatherData.daily.temperature_2m_min))}
                    </span>
                    <span className="text-lg text-blue-400 ml-0.5">°C</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Carte de vent */}
      <div className="bg-black/40 backdrop-blur-sm rounded-lg p-2">
        <div className="flex items-start gap-2">
          <Wind className="text-indigo-400" size={16} />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-400 mb-1">Vent</p>
            <div className="flex flex-col">
              <span className="text-base font-bold text-white -ml-0.5">RAFALES MAX</span>
              <div className="flex flex-col mt-1">
                <div className="flex items-baseline">
                  <span className={`text-5xl font-bold text-indigo-400 tabular-nums leading-none ${
                    Math.max(...weatherData.daily.windgusts_10m_max) >= 100 ? 'text-4xl' : 'text-5xl'
                  }`}>
                    {Math.round(Math.max(...weatherData.daily.windgusts_10m_max))}
                  </span>
                  <span className="text-lg text-indigo-400 ml-1">km/h</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Carte de précipitations */}
      <div className="bg-black/40 backdrop-blur-sm rounded-lg p-2">
        <div className="flex items-start gap-2">
          <Umbrella className="text-sky-400" size={16} />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-400 mb-1">Précipitations</p>
            <div className="flex flex-col">
              <span className="text-base font-bold text-white -ml-0.5">CUMUL MAX</span>
              <div className="flex items-baseline mt-1">
                <span className={`font-bold text-sky-400 tabular-nums leading-none ${
                  Math.round(weatherData.daily.precipitation_sum[maxPrecipIndex]) >= 100 ? 'text-4xl' : 'text-5xl'
                }`}>
                  {Math.round(weatherData.daily.precipitation_sum[maxPrecipIndex])}
                </span>
                <span className="text-lg text-sky-400 ml-1">mm</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* État actuel - uniquement affiché pour J0 */}
      {isCurrentDay && (
        <div className={`bg-black/40 backdrop-blur-sm rounded-lg p-2 ${
          currentAlert ? `border border-${currentAlert.type === 'danger' ? 'red' : 'orange'}-500/20 ${
            currentAlert.type === 'danger' ? 'alert-high' :
            currentAlert.type === 'warning' ? 'alert-medium' : 'alert-low'
          }` : ''
        }`}>
          <div className="flex items-start gap-2">
            {currentAlert ? currentAlert.icon : <Sun className="text-green-400" size={16} />}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-400 mb-1">État actuel</p>
              <div className="flex justify-between items-baseline">
                <span className={`text-base font-bold ${currentAlert ? currentAlert.color : 'text-green-400'}`}>
                  {currentAlert ? currentAlert.title : 'CONDITIONS FAVORABLES'}
                </span>
                <span className="text-lg">
                  {currentAlert ? currentAlert.emoji : '☀️'}
                </span>
              </div>
              <p className={`text-xs font-medium ${currentAlert ? currentAlert.color : 'text-green-400'} mt-0.5`}>
                {currentAlert ? currentAlert.message : 'Aucune alerte météo'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};