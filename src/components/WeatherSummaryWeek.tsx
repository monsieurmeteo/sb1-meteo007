import React from 'react';
import { WeatherData } from '../types/weather';
import { Sun, Wind, CloudRain, CloudSnow, CloudLightning, AlertTriangle } from 'lucide-react';
import { getThunderProbability } from '../utils/weatherThresholds';
import { getHeatwaveProbability, findNearestDepartment, HEATWAVE_THRESHOLDS } from '../utils/heatwaveThresholds';

interface WeatherSummaryWeekProps {
  weatherData: WeatherData;
  selectedCity?: { name: string; postalCode: string; latitude: number; longitude: number; };
  daysToShow: number;
}

export const WeatherSummaryWeek: React.FC<WeatherSummaryWeekProps> = ({ 
  weatherData, 
  selectedCity,
  daysToShow = 1
}) => {
  const weekData = {
    time: weatherData.daily.time.slice(0, daysToShow),
    temperature_2m_max: weatherData.daily.temperature_2m_max.slice(0, daysToShow),
    temperature_2m_min: weatherData.daily.temperature_2m_min.slice(0, daysToShow),
    precipitation_sum: weatherData.daily.precipitation_sum.slice(0, daysToShow),
    windgusts_10m_max: weatherData.daily.windgusts_10m_max.slice(0, daysToShow),
    snowfall_sum: weatherData.daily.snowfall_sum.slice(0, daysToShow),
  };

  const maxTemp = Math.max(...weekData.temperature_2m_max);
  const minTemp = Math.min(...weekData.temperature_2m_min);
  const maxWind = Math.max(...weekData.windgusts_10m_max);
  const totalPrecip = weekData.precipitation_sum.reduce((sum, amount) => sum + amount, 0);
  const totalSnow = weekData.snowfall_sum.reduce((sum, amount) => sum + amount, 0);
  
  // Analyse détaillée des orages
  const thunderAnalysis = weatherData.hourly.time.slice(0, daysToShow * 24).reduce((acc, time, index) => {
    const cape = weatherData.hourly.cape[index];
    const humidity = weatherData.hourly.relative_humidity_2m[index];
    const code = weatherData.hourly.weathercode[index];
    const precipSum = weatherData.daily.precipitation_sum[Math.floor(index / 24)];
    const probability = getThunderProbability(cape, humidity, code, precipSum);
    
    if (probability >= 20) {
      const date = new Date(time);
      const day = date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
      const hour = date.getHours();
      
      if (!acc[day]) {
        acc[day] = {
          hours: [],
          maxProb: probability,
          peakHour: hour
        };
      }
      
      acc[day].hours.push(hour);
      if (probability > acc[day].maxProb) {
        acc[day].maxProb = probability;
        acc[day].peakHour = hour;
      }
    }
    return acc;
  }, {} as Record<string, { hours: number[]; maxProb: number; peakHour: number; }>);

  const hasThunder = Object.keys(thunderAnalysis).length > 0;

  // Analyse de la canicule avec niveaux probable et confirmée
  const analyzeHeatwave = () => {
    if (!selectedCity || daysToShow < 2) {
      return { 
        level: 'none', 
        consecutiveDays: 0, 
        details: 'Données insuffisantes',
        isHeatwave: false,
        isProbable: false
      };
    }

    const deptCode = findNearestDepartment(selectedCity.latitude, selectedCity.longitude);
    const thresholds = HEATWAVE_THRESHOLDS[deptCode] || HEATWAVE_THRESHOLDS['75'];
    
    let consecutiveDays = 0;
    let maxConsecutive = 0;
    let heatwaveDays: string[] = [];
    let currentSequence: string[] = [];

    // Vérifier chaque jour
    for (let i = 0; i < Math.min(daysToShow, 15); i++) {
      const tempMax = weatherData.daily.temperature_2m_max[i];
      const tempMin = weatherData.daily.temperature_2m_min[i];
      const date = weatherData.daily.time[i];
      
      const dayExceeded = tempMax >= thresholds.dayThreshold;
      const nightExceeded = tempMin >= thresholds.nightThreshold;
      
      if (dayExceeded && nightExceeded) {
        consecutiveDays++;
        const formattedDate = new Date(date).toLocaleDateString('fr-FR', { 
          weekday: 'short', 
          day: 'numeric' 
        });
        currentSequence.push(formattedDate);
        
        if (consecutiveDays > maxConsecutive) {
          maxConsecutive = consecutiveDays;
          heatwaveDays = [...currentSequence];
        }
      } else {
        consecutiveDays = 0;
        currentSequence = [];
      }
    }

    // Déterminer le niveau
    let level: 'none' | 'probable' | 'confirmed' = 'none';
    let isHeatwave = false;
    let isProbable = false;

    if (maxConsecutive >= 3) {
      level = 'confirmed';
      isHeatwave = true;
    } else if (maxConsecutive >= 2) {
      level = 'probable';
      isProbable = true;
    }
    
    return {
      level,
      isHeatwave,
      isProbable,
      consecutiveDays: maxConsecutive,
      heatwaveDays: heatwaveDays.slice(0, maxConsecutive),
      thresholds,
      details: level === 'confirmed'
        ? `${maxConsecutive} jours consécutifs (${thresholds.dayThreshold}°/${thresholds.nightThreshold}°)`
        : level === 'probable'
          ? `${maxConsecutive} jours consécutifs (${thresholds.dayThreshold}°/${thresholds.nightThreshold}°)`
          : maxConsecutive > 0 
            ? `${maxConsecutive} jour${maxConsecutive > 1 ? 's' : ''} seulement`
            : 'Seuils non atteints'
    };
  };

  const heatwaveAnalysis = analyzeHeatwave();

  const maxTempIndex = weekData.temperature_2m_max.indexOf(maxTemp);
  const minTempIndex = weekData.temperature_2m_min.indexOf(minTemp);
  const maxWindIndex = weekData.windgusts_10m_max.indexOf(maxWind);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric'
    });
  };

  const formatTimeRange = (hours: number[]) => {
    if (hours.length === 0) return '';
    const sortedHours = [...hours].sort((a, b) => a - b);
    let ranges: string[] = [];
    let start = sortedHours[0];
    let prev = start;

    for (let i = 1; i <= sortedHours.length; i++) {
      if (i === sortedHours.length || sortedHours[i] !== prev + 1) {
        ranges.push(start === prev ? 
          `${start}h` : 
          `${start}h-${prev}h`
        );
        if (i < sortedHours.length) {
          start = sortedHours[i];
        }
      }
      if (i < sortedHours.length) {
        prev = sortedHours[i];
      }
    }
    return ranges.join(', ');
  };

  const precipDays = weekData.precipitation_sum
    .map((amount, index) => ({ amount, date: weekData.time[index] }))
    .filter(day => day.amount > 0);

  const snowDays = weekData.snowfall_sum
    .map((amount, index) => ({ amount, date: weekData.time[index] }))
    .filter(day => day.amount > 0);

  // Fonction pour obtenir les styles selon le niveau de canicule
  const getHeatwaveStyles = () => {
    switch (heatwaveAnalysis.level) {
      case 'confirmed':
        return {
          borderClass: 'border-2 border-red-500/50',
          textClass: 'text-red-400 value-alert px-2 py-1 rounded-lg border border-red-400/50',
          iconClass: 'text-red-400',
          pulseClass: 'animate-pulse-fast',
          label: 'OUI',
          bgClass: 'bg-red-500/10'
        };
      case 'probable':
        return {
          borderClass: 'border-2 border-orange-500/50',
          textClass: 'text-orange-400 value-important px-2 py-1 rounded-lg border border-orange-400/50',
          iconClass: 'text-orange-400',
          pulseClass: 'animate-pulse',
          label: 'PROBABLE',
          bgClass: 'bg-orange-500/10'
        };
      default:
        return {
          borderClass: '',
          textClass: 'text-gray-400',
          iconClass: 'text-gray-400',
          pulseClass: '',
          label: 'NON',
          bgClass: ''
        };
    }
  };

  const heatwaveStyles = getHeatwaveStyles();

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="bg-black/40 backdrop-blur-sm rounded-lg p-3">
        <div className="flex items-center gap-2 mb-1">
          <Sun className="text-yellow-400" size={16} />
          <span className="text-sm text-gray-400">MINI/MAXI</span>
        </div>
        <div className="flex flex-col">
          <div className="flex items-baseline">
            <span className={`text-4xl font-bold text-blue-400 ${minTemp <= -5 ? 'value-important' : ''}`}>
              {Math.round(minTemp)}
            </span>
            <span className="text-xl text-gray-400 mx-1">/</span>
            <span className={`text-4xl font-bold text-red-400 ${maxTemp >= 30 ? 'value-important' : ''}`}>
              {Math.round(maxTemp)}
            </span>
            <span className="text-lg text-gray-400 ml-1">°C</span>
          </div>
          <div className="mt-1 space-y-0.5">
            <div className="flex items-center gap-1 text-xs">
              <span className="text-gray-500">Min :</span>
              <span className="text-blue-400">{formatDate(weekData.time[minTempIndex])}</span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <span className="text-gray-500">Max :</span>
              <span className="text-red-400">{formatDate(weekData.time[maxTempIndex])}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-black/40 backdrop-blur-sm rounded-lg p-3">
        <div className="flex items-center gap-2 mb-1">
          <Wind className="text-indigo-400" size={16} />
          <span className="text-sm text-gray-400">RAFALES MAX</span>
        </div>
        <div className="flex flex-col">
          <div className="flex items-baseline">
            <span className={`font-bold text-indigo-400 ${
              maxWind >= 90 ? 'value-alert' : ''
            } ${maxWind >= 100 ? 'text-4xl' : 'text-5xl'}`}>
              {Math.round(maxWind)}
            </span>
            <span className="text-lg text-indigo-400 ml-1">km/h</span>
          </div>
          <div className="mt-1">
            <div className="flex items-center gap-1 text-xs">
              <span className="text-gray-500">Le :</span>
              <span className="text-indigo-400">{formatDate(weekData.time[maxWindIndex])}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-black/40 backdrop-blur-sm rounded-lg p-3">
        <div className="flex items-center gap-2 mb-1">
          <CloudRain className="text-sky-400" size={16} />
          <span className="text-sm text-gray-400">CUMUL PLUIE</span>
        </div>
        <div className="flex flex-col items-start">
          {totalPrecip > 0 ? (
            <>
              <div className="flex items-baseline">
                <span className={`font-bold text-sky-400 ${
                  totalPrecip >= 50 ? 'value-alert' : ''
                } ${totalPrecip >= 100 ? 'text-xl' : 'text-2xl'}`}>
                  {Math.round(totalPrecip)}
                </span>
                <span className="text-lg text-sky-400 ml-1">mm</span>
              </div>
              {precipDays.length > 0 && (
                <div className="mt-1 space-y-0.5 max-h-48 overflow-y-auto">
                  {precipDays.map(({ date, amount }) => (
                    <div key={date} className="flex items-center gap-1 text-xs">
                      <span className="text-gray-500">{formatDate(date)} :</span>
                      <span className="text-sky-400">
                        {amount.toFixed(1)} mm
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <span className="text-2xl font-bold text-gray-400">NON</span>
          )}
        </div>
      </div>

      <div className="bg-black/40 backdrop-blur-sm rounded-lg p-3">
        <div className="flex items-center gap-2 mb-1">
          <CloudLightning className="text-yellow-400" size={16} />
          <span className="text-sm text-gray-400">ORAGES</span>
        </div>
        <div className="flex flex-col">
          <div className="flex items-center">
            <span className={`text-2xl font-bold ${hasThunder ? 'text-yellow-400 probability-value-animated px-2 py-1 rounded-lg border border-yellow-400/50' : 'text-gray-400'}`}>
              {hasThunder ? 'OUI' : 'NON'}
            </span>
          </div>
          {hasThunder && (
            <div className="mt-1 space-y-0.5 max-h-48 overflow-y-auto">
              {Object.entries(thunderAnalysis).map(([day, data]) => (
                <div key={day} className="text-xs">
                  <div className="flex items-center gap-1">
                    <span className="text-gray-500">{day} :</span>
                    <span className="text-yellow-400">
                      {formatTimeRange(data.hours)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-500">Pic :</span>
                    <span className="text-yellow-400">
                      {data.peakHour}h
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Indicateur de canicule avec niveaux probable et confirmée */}
      <div className={`relative backdrop-blur-sm rounded-lg p-3 overflow-hidden ${
        heatwaveStyles.bgClass
      } ${heatwaveStyles.borderClass}`}>
        {(heatwaveAnalysis.isHeatwave || heatwaveAnalysis.isProbable) && (
          <div className={`absolute inset-0 rounded-lg ${heatwaveStyles.borderClass} ${heatwaveStyles.pulseClass}`}></div>
        )}
        <div className="relative flex flex-col items-start justify-center h-full">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className={heatwaveStyles.iconClass} size={16} />
            <span className="text-sm text-gray-400">CANICULE</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center">
              <span className={`text-lg font-bold ${heatwaveStyles.textClass}`}>
                {heatwaveStyles.label}
              </span>
            </div>
            <div className="mt-1 space-y-0.5">
              <div className="text-xs">
                <span className="text-gray-500">Seuils :</span>
                <span className={`ml-1 ${
                  heatwaveAnalysis.isHeatwave ? 'text-red-400' : 
                  heatwaveAnalysis.isProbable ? 'text-orange-400' : 'text-gray-400'
                }`}>
                  {heatwaveAnalysis.thresholds?.dayThreshold || 'N/A'}°/{heatwaveAnalysis.thresholds?.nightThreshold || 'N/A'}°
                </span>
              </div>
              <div className="text-xs">
                <span className="text-gray-500">Détail :</span>
                <span className={`ml-1 ${
                  heatwaveAnalysis.isHeatwave ? 'text-red-400' : 
                  heatwaveAnalysis.isProbable ? 'text-orange-400' : 'text-gray-400'
                }`}>
                  {heatwaveAnalysis.details}
                </span>
              </div>
              {(heatwaveAnalysis.isHeatwave || heatwaveAnalysis.isProbable) && heatwaveAnalysis.heatwaveDays.length > 0 && (
                <div className="text-xs">
                  <span className="text-gray-500">Jours :</span>
                  <span className={`ml-1 ${
                    heatwaveAnalysis.isHeatwave ? 'text-red-400' : 'text-orange-400'
                  }`}>
                    {heatwaveAnalysis.heatwaveDays.join(', ')}
                  </span>
                </div>
              )}
              {heatwaveAnalysis.level !== 'none' && (
                <div className="text-xs">
                  <span className="text-gray-500">Niveau :</span>
                  <span className={`ml-1 font-bold ${
                    heatwaveAnalysis.isHeatwave ? 'text-red-400' : 'text-orange-400'
                  }`}>
                    {heatwaveAnalysis.isHeatwave ? 'CONFIRMÉE' : 'PROBABLE'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-black/40 backdrop-blur-sm rounded-lg p-3">
        <div className="flex items-center gap-2 mb-1">
          <CloudSnow className="text-blue-200" size={16} />
          <span className="text-sm text-gray-400">NEIGE</span>
        </div>
        <div className="flex flex-col items-start">
          {totalSnow > 0 ? (
            <>
              <div className="flex items-baseline">
                <span className="value-alert font-bold text-blue-200 text-2xl">
                  {Math.round(totalSnow)}
                </span>
                <span className="text-lg text-blue-200 ml-1">cm</span>
              </div>
              <div className="mt-1 space-y-0.5 max-h-48 overflow-y-auto">
                {snowDays.map(({ date, amount }) => (
                  <div key={date} className="flex items-center gap-1 text-xs">
                    <span className="text-gray-500">{formatDate(date)} :</span>
                    <span className="text-blue-200">
                      {amount.toFixed(1)} cm
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <span className="text-2xl font-bold text-gray-400">NON</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default WeatherSummaryWeek;