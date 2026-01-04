import React from 'react';
import { ITNData, ITN_CITIES } from '../types/weather';

interface ITNTableProps {
  data: ITNData[];
  selectedDate: string;
}

export const ITNTable: React.FC<ITNTableProps> = ({ data, selectedDate }) => {
  const selectedData = data.find(d => d.date === selectedDate);
  if (!selectedData) return null;

  // Grouper les villes par région
  const citiesByRegion = selectedData.cities.reduce((acc, city) => {
    const cityInfo = ITN_CITIES.find(c => c.name === city.name);
    if (cityInfo) {
      if (!acc[cityInfo.region]) {
        acc[cityInfo.region] = [];
      }
      acc[cityInfo.region].push(city);
    }
    return acc;
  }, {} as Record<string, typeof selectedData.cities>);

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden">
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-4">
          Détail des températures par région
        </h3>
        <div className="space-y-6">
          {Object.entries(citiesByRegion).map(([region, cities]) => (
            <div key={region}>
              <h4 className="text-sm font-medium text-blue-400 mb-2">{region}</h4>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-xs text-gray-400">
                      <th className="text-left py-2">Ville</th>
                      <th className="text-right py-2">Min</th>
                      <th className="text-right py-2">Max</th>
                      <th className="text-right py-2">Moyenne</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {cities.map(city => (
                      <tr key={city.name} className="text-sm">
                        <td className="py-2 text-white">{city.name}</td>
                        <td className="text-right py-2 text-cyan-400">
                          {Math.round(city.tempMin)}°
                        </td>
                        <td className="text-right py-2 text-red-400">
                          {Math.round(city.tempMax)}°
                        </td>
                        <td className="text-right py-2 text-yellow-400">
                          {Math.round(city.tempMoy)}°
                        </td>
                      </tr>
                    ))}
                    <tr className="font-medium bg-gray-800/50">
                      <td className="py-2 text-white">Moyenne région</td>
                      <td className="text-right py-2 text-cyan-400">
                        {Math.round(
                          cities.reduce((sum, city) => sum + city.tempMin, 0) / cities.length
                        )}°
                      </td>
                      <td className="text-right py-2 text-red-400">
                        {Math.round(
                          cities.reduce((sum, city) => sum + city.tempMax, 0) / cities.length
                        )}°
                      </td>
                      <td className="text-right py-2 text-yellow-400">
                        {Math.round(
                          cities.reduce((sum, city) => sum + city.tempMoy, 0) / cities.length
                        )}°
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};