import React from 'react';
import { ITNData } from '../types/weather';
import { Thermometer } from 'lucide-react';

interface ITNSummaryProps {
  data: ITNData[];
  selectedDate: string;
}

export const ITNSummary: React.FC<ITNSummaryProps> = ({ data, selectedDate }) => {
  const selectedData = data.find(d => d.date === selectedDate);
  if (!selectedData) return null;

  const ecart = selectedData.itn - selectedData.normal;
  const isWarmer = ecart > 0;
  const isSignificant = Math.abs(ecart) > 2;

  const getStatusColor = () => {
    if (isSignificant) {
      return isWarmer ? 'text-red-400' : 'text-cyan-400';
    }
    return 'text-green-400';
  };

  const getStatusMessage = () => {
    if (isSignificant) {
      return isWarmer
        ? 'Anomalie chaude significative'
        : 'Anomalie froide significative';
    }
    return 'Conforme aux normales';
  };

  const getStatusDescription = () => {
    if (isSignificant) {
      return isWarmer
        ? 'Les températures sont nettement supérieures aux normales saisonnières'
        : 'Les températures sont nettement inférieures aux normales saisonnières';
    }
    return 'Les températures sont proches des normales saisonnières';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
        <div className="flex items-center gap-2 mb-4">
          <Thermometer className="text-blue-400" size={20} />
          <h3 className="text-lg font-semibold text-white">
            Indicateur Thermique National
          </h3>
        </div>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-baseline mb-1">
              <span className="text-sm text-gray-400">ITN du jour</span>
              <span className="text-2xl font-bold text-blue-400">
                {selectedData.itn.toFixed(1)}°C
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-gray-400">Normale 1981-2010</span>
              <span className="text-lg text-gray-300">
                {selectedData.normal.toFixed(1)}°C
              </span>
            </div>
          </div>
          <div className="pt-4 border-t border-gray-800">
            <div className="flex justify-between items-baseline mb-1">
              <span className="text-sm text-gray-400">Écart à la normale</span>
              <span className={`text-xl font-bold ${isWarmer ? 'text-red-400' : 'text-cyan-400'}`}>
                {isWarmer ? '+' : ''}{ecart.toFixed(1)}°C
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
        <h3 className="text-lg font-semibold text-white mb-4">
          Analyse de la situation
        </h3>
        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
              <span className={`font-medium ${getStatusColor()}`}>
                {getStatusMessage()}
              </span>
            </div>
            <p className="text-sm text-gray-300">
              {getStatusDescription()}
            </p>
          </div>
          <div className="pt-4 border-t border-gray-800">
            <h4 className="text-sm font-medium text-white mb-2">
              Répartition géographique
            </h4>
            <p className="text-sm text-gray-300">
              {selectedData.cities.filter(c => c.tempMoy > selectedData.normal).length} stations sur {selectedData.cities.length} présentent des températures supérieures à la normale
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};