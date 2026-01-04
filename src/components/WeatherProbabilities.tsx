import React from 'react';
import { WeatherData } from '../types/weather';
import { CloudRain, CloudSnow, CloudLightning, CloudFog, Wind, Snowflake, Thermometer, AlertTriangle } from 'lucide-react';
import {
  getFrostProbability,
  getHeatProbability,
  getRainProbability,
  getFogProbability,
  getSnowProbability,
  getThunderProbability,
  getWindProbability,
  getAlertLevel,
  getAlertClass,
  shouldAnimate
} from '../utils/weatherThresholds';
import { getHeatwaveProbability } from '../utils/heatwaveThresholds';

interface WeatherProbabilitiesProps {
  weatherData: WeatherData;
  cityCoordinates?: { latitude: number; longitude: number };
}

export const WeatherProbabilities: React.FC<WeatherProbabilitiesProps> = ({ 
  weatherData, 
  cityCoordinates = { latitude: 48.8566, longitude: 2.3522 } // Paris par défaut
}) => {
  const weatherTypes = [
    { id: 'frost', icon: <Snowflake className="text-blue-500" size={20} />, label: 'Risque de gel' },
    { id: 'heat', icon: <Thermometer className="text-red-500" size={20} />, label: 'Risque de chaleur' },
    { id: 'heatwave', icon: <AlertTriangle className="text-orange-500" size={20} />, label: 'Risque de canicule (seuils officiels)' },
    { id: 'rain', icon: <CloudRain className="text-sky-500" size={20} />, label: 'Risque de pluie' },
    { id: 'thunder', icon: <CloudLightning className="text-yellow-500" size={20} />, label: "Risque d'orage" },
    { id: 'snow', icon: <CloudSnow className="text-blue-300" size={20} />, label: 'Risque de neige' },
    { id: 'wind', icon: <Wind className="text-purple-500" size={20} />, label: 'Risque de vent fort' },
    { id: 'fog', icon: <CloudFog className="text-gray-300" size={20} />, label: 'Risque de brouillard' }
  ];

  const formatValue = (value: number, type: string): string => {
    switch (type) {
      case 'frost':
      case 'heat':
        return value.toFixed(1);
      default:
        return value >= 1 ? Math.round(value).toString() : value.toFixed(1);
    }
  };

  const calculateProbabilities = (index: number) => {
    const startHour = index * 24;
    const endHour = startHour + 24;
    
    const temps = weatherData.hourly.temperature_2m.slice(startHour, endHour);
    const humidities = weatherData.hourly.relative_humidity_2m.slice(startHour, endHour);
    const winds = weatherData.hourly.windspeed_10m.slice(startHour, endHour);
    const codes = weatherData.hourly.weathercode.slice(startHour, endHour);
    const capes = weatherData.hourly.cape.slice(startHour, endHour);
    
    const tempMin = weatherData.daily.temperature_2m_min[index];
    const tempMax = weatherData.daily.temperature_2m_max[index];
    const precipSum = weatherData.daily.precipitation_sum[index];
    const precipProb = weatherData.daily.precipitation_probability_max[index];
    const snowfallSum = weatherData.daily.snowfall_sum[index];
    const maxWindGusts = weatherData.daily.windgusts_10m_max[index];
    
    const fogHours = codes.filter(code => code === 45 || code === 48).length;
    const snowHours = codes.filter(code => code >= 71 && code <= 77).length;
    
    const avgHumidity = humidities.reduce((a, b) => a + b, 0) / humidities.length;
    const avgWindSpeed = winds.reduce((a, b) => a + b, 0) / winds.length;
    const maxCape = Math.max(...capes);
    const dominantCode = codes.sort((a, b) =>
      codes.filter(v => v === a).length - codes.filter(v => v === b).length
    ).pop() || 0;

    // Calcul de la canicule avec les seuils officiels
    const heatwaveData = getHeatwaveProbability(
      cityCoordinates.latitude,
      cityCoordinates.longitude,
      tempMax,
      tempMin
    );

    return {
      frost: {
        probability: getFrostProbability(tempMin),
        value: tempMin,
        unit: '°C'
      },
      heat: {
        probability: getHeatProbability(tempMax),
        value: tempMax,
        unit: '°C'
      },
      heatwave: {
        probability: heatwaveData.probability,
        value: undefined,
        unit: '',
        details: heatwaveData.details,
        department: heatwaveData.department,
        thresholds: heatwaveData.thresholds
      },
      rain: {
        probability: getRainProbability(precipProb, precipSum, dominantCode),
        value: precipSum,
        unit: 'mm'
      },
      thunder: {
        probability: getThunderProbability(maxCape, avgHumidity, dominantCode, precipSum),
        value: undefined,
        unit: ''
      },
      snow: {
        probability: getSnowProbability(snowHours, precipSum, tempMin, dominantCode, snowfallSum),
        value: snowfallSum,
        unit: 'cm'
      },
      wind: {
        probability: getWindProbability(maxWindGusts),
        value: maxWindGusts,
        unit: 'km/h'
      },
      fog: {
        probability: getFogProbability(fogHours, avgHumidity, avgWindSpeed),
        value: fogHours,
        unit: 'h'
      }
    };
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    const weekday = d.toLocaleDateString('fr-FR', { weekday: 'short' })
      .replace('.', '')
      .toLowerCase();
    const day = d.getDate();
    return `${weekday} ${day}`;
  };

  return (
    <div className="space-y-4">
      {weatherTypes.map(type => (
        <div key={type.id} className="bg-gray-900 rounded-lg p-4 border border-gray-800">
          <div className="flex items-center gap-2 mb-4">
            {type.icon}
            <h3 className="text-sm font-medium text-white">{type.label}</h3>
          </div>
          
          {/* Affichage spécial pour la canicule */}
          {type.id === 'heatwave' && (
            <div className="mb-3 p-3 bg-orange-500/10 rounded-lg border border-orange-500/30">
              <div className="text-xs text-orange-400 mb-1">
                Seuils officiels Météo-France
              </div>
              {(() => {
                const firstDayData = calculateProbabilities(0);
                const heatwaveInfo = firstDayData.heatwave;
                return (
                  <div className="space-y-1">
                    <div className="text-xs text-gray-300">
                      Département : {heatwaveInfo.department}
                    </div>
                    <div className="text-xs text-gray-300">
                      Seuils : {heatwaveInfo.thresholds.dayThreshold}°C jour / {heatwaveInfo.thresholds.nightThreshold}°C nuit
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          <div className="grid grid-cols-5 gap-2">
            {weatherData.daily.time.slice(0, 15).map((date, index) => {
              const probs = calculateProbabilities(index);
              const { probability, value, unit, details } = probs[type.id as keyof typeof probs];
              const alertLevel = getAlertLevel(probability);
              const alertClass = getAlertClass(alertLevel);
              const animate = shouldAnimate(probability);

              return (
                <div
                  key={date}
                  className={`rounded-lg p-2 ${alertClass} ${
                    type.id === 'heatwave' && probability > 0 ? 'relative group' : ''
                  }`}
                  title={type.id === 'heatwave' && details ? details : undefined}
                >
                  <div className="text-center">
                    <div className="text-[10px] text-gray-400 mb-1 whitespace-nowrap">
                      {formatDate(date)}
                    </div>
                    <span className={`text-lg font-bold ${
                      probability >= 90 ? 'text-purple-400' :
                      probability >= 70 ? 'text-red-400' :
                      probability >= 50 ? 'text-orange-400' :
                      probability >= 25 ? 'text-yellow-400' :
                      'text-gray-400'
                    } ${animate ? 'probability-value-animated' : ''}`}>
                      {Math.round(probability)}%
                    </span>
                    {value !== undefined && (
                      <div className="text-[10px] text-gray-400 mt-1">
                        {formatValue(value, type.id)}{unit}
                      </div>
                    )}
                    
                    {/* Tooltip pour la canicule */}
                    {type.id === 'heatwave' && probability > 0 && details && (
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10 whitespace-nowrap">
                        {details}
                      </div>
                    )}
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

export default WeatherProbabilities;