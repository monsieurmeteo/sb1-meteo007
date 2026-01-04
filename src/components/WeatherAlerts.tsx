import React from 'react';
import { WeatherData } from '../types/weather';
import { Sun, CloudRain, CloudSnow, CloudFog, CloudLightning, Wind, Thermometer } from 'lucide-react';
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
  type AlertLevel
} from '../utils/weatherThresholds';

interface WeatherAlertsProps {
  weatherData: WeatherData;
  disableAnimations?: boolean;
}

interface WeatherAlert {
  type: 'danger' | 'warning' | 'info';
  icon: JSX.Element;
  title: string;
  message: string;
  date: string;
  level: AlertLevel;
  color: string;
  probability: number;
}

const WeatherAlerts: React.FC<WeatherAlertsProps> = ({ weatherData }) => {
  const formatDay = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  };

  const getAlertColor = (type: 'danger' | 'warning' | 'info', probability: number): string => {
    if (probability >= 90) return 'text-purple-400';
    if (probability >= 70) return 'text-red-400';
    if (probability >= 50) return 'text-orange-400';
    return 'text-gray-400';
  };

  const getAlerts = (): WeatherAlert[] => {
    const alerts: WeatherAlert[] = [];

    // Parcourir les 15 jours de prévisions
    weatherData.daily.time.forEach((date, i) => {
      const formattedDate = formatDay(date);
      
      // Données journalières
      const tempMax = weatherData.daily.temperature_2m_max[i];
      const tempMin = weatherData.daily.temperature_2m_min[i];
      const precip = weatherData.daily.precipitation_sum[i];
      const windGusts = weatherData.daily.windgusts_10m_max[i];
      
      // Données horaires pour la journée
      const startHour = i * 24;
      const endHour = startHour + 24;
      const codes = weatherData.hourly.weathercode.slice(startHour, endHour);
      const capes = weatherData.hourly.cape.slice(startHour, endHour);
      const humidities = weatherData.hourly.relative_humidity_2m.slice(startHour, endHour);
      
      // Calcul des probabilités
      const heatProb = getHeatProbability(tempMax);
      const frostProb = getFrostProbability(tempMin);
      const maxCape = Math.max(...capes);
      const avgHumidity = humidities.reduce((a, b) => a + b, 0) / humidities.length;
      const dominantCode = codes.sort((a, b) =>
        codes.filter(v => v === a).length - codes.filter(v => v === b).length
      ).pop() || 0;
      const thunderProb = getThunderProbability(maxCape, avgHumidity, dominantCode);
      const windProb = getWindProbability(windGusts);
      const rainProb = getRainProbability(0, precip, dominantCode);

      // Alertes de chaleur
      if (heatProb >= 50) {
        alerts.push({
          type: 'danger',
          icon: <Thermometer className="text-red-400" size={24} />,
          title: 'CHALEUR',
          message: `Température maximale de ${Math.round(tempMax)}°C`,
          date: formattedDate,
          level: getAlertLevel(heatProb),
          color: getAlertColor('danger', heatProb),
          probability: heatProb
        });
      }

      // Alertes de gel
      if (frostProb >= 50) {
        alerts.push({
          type: 'danger',
          icon: <Thermometer className="text-blue-400" size={24} />,
          title: 'GEL',
          message: `Température minimale de ${Math.round(tempMin)}°C`,
          date: formattedDate,
          level: getAlertLevel(frostProb),
          color: getAlertColor('danger', frostProb),
          probability: frostProb
        });
      }

      // Alertes d'orage
      if (thunderProb >= 50) {
        alerts.push({
          type: 'danger',
          icon: <CloudLightning className="text-yellow-400" size={24} />,
          title: 'ORAGE',
          message: `Risque d'orages`,
          date: formattedDate,
          level: getAlertLevel(thunderProb),
          color: getAlertColor('danger', thunderProb),
          probability: thunderProb
        });
      }

      // Alertes de précipitations
      if (rainProb >= 50) {
        alerts.push({
          type: 'warning',
          icon: <CloudRain className="text-blue-400" size={24} />,
          title: 'PLUIE',
          message: `${Math.round(precip)} mm de précipitations`,
          date: formattedDate,
          level: getAlertLevel(rainProb),
          color: getAlertColor('warning', rainProb),
          probability: rainProb
        });
      }

      // Alertes de vent
      if (windProb >= 50) {
        alerts.push({
          type: 'danger',
          icon: <Wind className="text-purple-400" size={24} />,
          title: 'VENT',
          message: `Rafales jusqu'à ${Math.round(windGusts)} km/h`,
          date: formattedDate,
          level: getAlertLevel(windProb),
          color: getAlertColor('danger', windProb),
          probability: windProb
        });
      }
    });

    return alerts.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      if (dateA.getTime() !== dateB.getTime()) {
        return dateA.getTime() - dateB.getTime();
      }
      const levelOrder = { extreme: 0, high: 1, medium: 2, low: 3, minimal: 4, none: 5 };
      return levelOrder[a.level] - levelOrder[b.level];
    });
  };

  const alerts = getAlerts();

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-white mb-3">Alertes météorologiques sur 15 jours</h2>
      {alerts.length > 0 ? (
        <div className="grid gap-2">
          {alerts.map((alert, index) => (
            <div
              key={`${alert.date}-${alert.title}-${index}`}
              className="rounded-lg p-3 backdrop-blur-sm bg-gray-900/80"
            >
              <div className="flex items-center gap-3">
                {alert.icon}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h5 className="text-sm font-medium text-white">{alert.title}</h5>
                    <div className={`inline-block px-2 py-0.5 rounded-lg ${getAlertClass(alert.level)}`}>
                      <span className={`text-xs font-medium ${alert.color}`}>
                        {Math.round(alert.probability)}%
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-300">{alert.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{alert.date}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-green-500/10 rounded-lg p-3">
          <div className="flex items-center gap-3">
            <Sun className="text-green-400" size={24} />
            <div>
              <h4 className="text-sm text-green-400 font-medium">Conditions favorables</h4>
              <p className="text-sm text-gray-300">
                Aucune alerte météo pour les 15 prochains jours
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WeatherAlerts;

export { WeatherAlerts };