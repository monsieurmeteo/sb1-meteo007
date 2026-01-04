import React from 'react';
import { WeatherData } from '../types/weather';
import { 
  Sun, 
  Wind, 
  CloudRain, 
  CloudSnow, 
  Thermometer, 
  Droplets,
  Gauge,
  CloudFog,
  Compass,
  Clock,
  Sunrise,
  Sunset,
  ThermometerSun
} from 'lucide-react';

interface WeatherMetricsProps {
  weatherData: WeatherData;
}

const ModelInfo: React.FC<{ weatherData: WeatherData }> = ({ weatherData }) => {
  return (
    <div className="px-3 py-2 bg-gray-800/50 rounded-lg text-xs text-gray-400">
      <div className="flex items-center justify-between">
        <span>Dernière mise à jour :</span>
        <span className="font-medium">
          {new Date(weatherData.current_weather_generation_time).toLocaleString('fr-FR')}
        </span>
      </div>
    </div>
  );
};

const WeatherMetrics: React.FC<WeatherMetricsProps> = ({ weatherData }) => {
  const formatValue = (value: number, threshold: number = 1): string => {
    if (value === 0) return '0';
    return value < threshold ? value.toFixed(1) : Math.round(value).toString();
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h${minutes.toString().padStart(2, '0')}`;
  };

  const getWindDirection = (degrees: number): string => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  };

  // Récupérer les données du jour
  const dayData = {
    // Températures
    tempMax: weatherData.daily.temperature_2m_max[0],
    tempMin: weatherData.daily.temperature_2m_min[0],
    feelsLikeMax: weatherData.daily.apparent_temperature_max[0],
    feelsLikeMin: weatherData.daily.apparent_temperature_min[0],
    
    // Précipitations
    precip: weatherData.daily.precipitation_sum[0],
    precipHours: weatherData.daily.precipitation_hours[0],
    precipProb: weatherData.daily.precipitation_probability_max[0],
    snowfall: weatherData.daily.snowfall_sum[0],
    
    // Vent
    windSpeed: weatherData.daily.windspeed_10m_max[0],
    windGusts: weatherData.daily.windgusts_10m_max[0],
    windDir: weatherData.daily.winddirection_10m_dominant[0],
    
    // Soleil
    sunrise: new Date(weatherData.daily.sunrise[0]),
    sunset: new Date(weatherData.daily.sunset[0]),
    daylight: weatherData.daily.daylight_duration[0],
    sunshine: weatherData.daily.sunshine_duration[0],
    radiation: weatherData.daily.shortwave_radiation_sum[0],

    // Données horaires moyennes
    pressure: weatherData.hourly.surface_pressure.slice(0, 24).reduce((a, b) => a + b, 0) / 24,
    humidity: weatherData.hourly.relative_humidity_2m.slice(0, 24).reduce((a, b) => a + b, 0) / 24,
    dewpoint: weatherData.hourly.dewpoint_2m.slice(0, 24).reduce((a, b) => a + b, 0) / 24,
    cloudCover: weatherData.hourly.cloud_cover.slice(0, 24).reduce((a, b) => a + b, 0) / 24,
    visibility: weatherData.hourly.visibility.slice(0, 24).reduce((a, b) => a + b, 0) / 24,
    soilTemp: weatherData.hourly.soil_temperature_0cm.slice(0, 24).reduce((a, b) => a + b, 0) / 24
  };

  return (
    <div className="px-3 pb-3 pt-1">
      <ModelInfo weatherData={weatherData} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
        {/* Températures */}
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <Thermometer className="text-red-400" size={16} />
            <h3 className="text-sm font-medium text-white">Températures</h3>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Maximale</span>
              <span className="text-sm font-medium text-red-400">{formatValue(dayData.tempMax)}°C</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Minimale</span>
              <span className="text-sm font-medium text-blue-400">{formatValue(dayData.tempMin)}°C</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Ressentie max</span>
              <span className="text-sm font-medium text-red-400">{formatValue(dayData.feelsLikeMax)}°C</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Ressentie min</span>
              <span className="text-sm font-medium text-blue-400">{formatValue(dayData.feelsLikeMin)}°C</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Point de rosée</span>
              <span className="text-sm font-medium text-green-400">{formatValue(dayData.dewpoint)}°C</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Température du sol</span>
              <span className="text-sm font-medium text-orange-400">{formatValue(dayData.soilTemp)}°C</span>
            </div>
          </div>
        </div>

        {/* Précipitations */}
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <CloudRain className="text-sky-400" size={16} />
            <h3 className="text-sm font-medium text-white">Précipitations</h3>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Cumul</span>
              <span className="text-sm font-medium text-sky-400">{formatValue(dayData.precip)} mm</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Durée</span>
              <span className="text-sm font-medium text-sky-400">{formatDuration(dayData.precipHours * 3600)}</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Probabilité</span>
              <span className="text-sm font-medium text-sky-400">{dayData.precipProb}%</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Neige</span>
              <span className="text-sm font-medium text-blue-200">{formatValue(dayData.snowfall)} cm</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Humidité</span>
              <span className="text-sm font-medium text-sky-400">{Math.round(dayData.humidity)}%</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Visibilité</span>
              <span className="text-sm font-medium text-purple-400">{(dayData.visibility / 1000).toFixed(1)} km</span>
            </div>
          </div>
        </div>

        {/* Vent */}
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <Wind className="text-purple-400" size={16} />
            <h3 className="text-sm font-medium text-white">Vent</h3>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Vitesse max</span>
              <span className="text-sm font-medium text-purple-400">{Math.round(dayData.windSpeed)} km/h</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Rafales</span>
              <span className="text-sm font-medium text-purple-400">{Math.round(dayData.windGusts)} km/h</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Direction</span>
              <span className="text-sm font-medium text-purple-400">
                {getWindDirection(dayData.windDir)} ({Math.round(dayData.windDir)}°)
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Pression</span>
              <span className="text-sm font-medium text-purple-400">{Math.round(dayData.pressure)} hPa</span>
            </div>
          </div>
        </div>

        {/* Ensoleillement */}
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <Sun className="text-yellow-400" size={16} />
            <h3 className="text-sm font-medium text-white">Ensoleillement</h3>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Lever</span>
              <span className="text-sm font-medium text-yellow-400">
                {dayData.sunrise.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Coucher</span>
              <span className="text-sm font-medium text-yellow-400">
                {dayData.sunset.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Durée du jour</span>
              <span className="text-sm font-medium text-yellow-400">{formatDuration(dayData.daylight)}</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Ensoleillement</span>
              <span className="text-sm font-medium text-yellow-400">{formatDuration(dayData.sunshine)}</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Rayonnement</span>
              <span className="text-sm font-medium text-yellow-400">{formatValue(dayData.radiation)} MJ/m²</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-gray-400">Couverture nuageuse</span>
              <span className="text-sm font-medium text-gray-400">{Math.round(dayData.cloudCover)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherMetrics;
export { WeatherMetrics, ModelInfo };