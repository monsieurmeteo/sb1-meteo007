import React, { useState, useEffect } from 'react';
import { getITNData } from '../services/itnService';
import { ITNData } from '../types/weather';
import { RefreshCw, Thermometer, Download } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  LabelList,
  Cell,
  Text
} from 'recharts';

const getTemperatureColor = (temp: number): string => {
  if (temp >= 30) return '#991B1B';    // Rouge très foncé (maximum)
  if (temp >= 25) return '#DC2626';    // Rouge foncé
  if (temp >= 20) return '#EF4444';    // Rouge
  if (temp >= 15) return '#F97316';    // Orange
  if (temp >= 10) return '#FBBF24';    // Jaune
  if (temp >= 5) return '#34D399';     // Vert
  if (temp >= 0) return '#93C5FD';     // Bleu très clair
  if (temp >= -2) return '#60A5FA';    // Bleu clair
  if (temp >= -5) return '#3B82F6';    // Bleu
  if (temp >= -7) return '#1D4ED8';    // Bleu foncé
  return '#1E3A8A';                    // Bleu très foncé (minimum)
};

const exportITNData = (data: ITNData[]) => {
  try {
    const BOM = '\uFEFF';
    const headers = [
      'Date',
      'ITN (°C)',
      'Normale (°C)',
      'Écart à la normale (°C)'
    ];

    const rows = data.map(day => {
      const values = [
        new Date(day.date).toLocaleDateString('fr-FR'),
        day.itn.toFixed(1),
        day.normal.toFixed(1),
        (day.itn - day.normal).toFixed(1)
      ];
      return values.join(';');
    });

    const csv = BOM + [headers.join(';'), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `itn_france.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Erreur lors de l\'export des données ITN:', error);
    throw new Error('Impossible d\'exporter les données');
  }
};

export const ITNChart: React.FC = () => {
  const [data, setData] = useState<ITNData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartWidth, setChartWidth] = useState(window.innerWidth);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const itnData = await getITNData();
      setData(itnData);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue';
      console.error('Error fetching ITN data:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const handleResize = () => {
      setChartWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const CustomTick = (props: any) => {
    const { x, y, payload } = props;
    const date = new Date(payload.value);
    const month = date.toLocaleDateString('fr-FR', { month: 'short' });
    const showMonth = date.getDate() === 1 || props.index === 0;

    return (
      <g transform={`translate(${x},${y})`}>
        {showMonth && (
          <text
            x={0}
            y={24}
            textAnchor="middle"
            fill="#9CA3AF"
            fontSize={chartWidth < 640 ? "8" : "10"}
          >
            {month}
          </text>
        )}
      </g>
    );
  };

  const CustomBarLabel = (props: any) => {
    const { x, y, width, value } = props;
    if (!value && value !== 0) return null;

    const fontSize = chartWidth < 640 ? "10" : "12";

    return (
      <g>
        {/* Cadre noir avec bordure rouge */}
        <rect
          x={x + width / 2 - 18}
          y={y - 22}
          width={36}
          height={16}
          fill="#000000"
          stroke="#EF4444"
          strokeWidth="2"
          rx="4"
        />
        {/* Texte de la valeur */}
        <text
          x={x + width / 2}
          y={y - 8}
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize={fontSize}
          fontWeight="bold"
        >
          {value.toFixed(1)}
        </text>
      </g>
    );
  };

  const CustomDayLabel = (props: any) => {
    if (!props || !props.payload || typeof props.payload.date !== 'string') {
      return null;
    }

    const { x, y, width, payload } = props;

    try {
      const date = new Date(payload.date);
      if (isNaN(date.getTime())) {
        return null;
      }

      const day = date.getDate();

      return (
        <text
          x={x + width / 2}
          y={y + 35}
          textAnchor="middle"
          fill="#9CA3AF"
          fontSize={chartWidth < 640 ? "8" : "10"}
        >
          {day}
        </text>
      );
    } catch (error) {
      console.error('Error in CustomDayLabel:', error);
      return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent"></div>
          <p className="text-gray-400">Calcul de l'ITN en cours...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6 max-w-md text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <RefreshCw size={16} />
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-6 max-w-md text-center">
          <p className="text-yellow-400">Aucune donnée disponible</p>
        </div>
      </div>
    );
  }

  const startDate = new Date(data[0].date);
  const endDate = new Date(data[data.length - 1].date);
  const period = `${startDate.toLocaleDateString('fr-FR', { 
    day: 'numeric',
    month: 'long'
  })} au ${endDate.toLocaleDateString('fr-FR', { 
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })}`;

  const calculateYDomain = () => {
    if (!data.length) return [0, 0];
    const values = data.map(d => d.itn);
    const min = Math.min(...values);
    const max = Math.max(...values);
    
    const range = max - min;
    const margin = range * 0.2;
    
    const roundedMin = Math.floor((min - margin) / 5) * 5;
    const roundedMax = Math.ceil((max + margin) / 5) * 5;
    
    return [roundedMin, roundedMax];
  };

  const yDomain = calculateYDomain();
  
  // Créer une échelle adaptée aux données prévues
  const createAdaptiveScale = () => {
    if (!data.length) return [];
    
    const values = data.map(d => d.itn);
    const minTemp = Math.min(...values);
    const maxTemp = Math.max(...values);
    
    // Étendre la plage pour avoir une meilleure visualisation
    const extendedMin = Math.floor(minTemp - 3);
    const extendedMax = Math.ceil(maxTemp + 3);
    
    // Créer une échelle avec des intervalles de 2°C
    const scale = [];
    for (let temp = extendedMin; temp <= extendedMax; temp += 2) {
      scale.push(temp);
    }
    
    return scale;
  };

  const temperatureScale = createAdaptiveScale();

  return (
    <div className="space-y-4">
      <div className="bg-gray-900 rounded-lg border border-gray-800">
        <div className="flex flex-col p-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <Thermometer size={20} className="text-blue-400" />
            <h3 className="text-sm font-medium text-gray-300">Indicateur Thermique National (°C)</h3>
          </div>
          <span className="text-xs text-gray-500 mt-1">{period}</span>
        </div>
        <div className="h-[300px] px-4 pb-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={data} 
              margin={{ 
                top: 30, 
                right: chartWidth < 640 ? 2 : 5, 
                left: 0, 
                bottom: chartWidth < 640 ? 40 : 35
              }}
            >
              <CartesianGrid stroke="#1F2937" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                tick={<CustomTick />}
                stroke="#4B5563"
                height={40}
                interval={chartWidth < 640 ? 2 : 0}
              />
              <YAxis
                stroke="#4B5563"
                tick={{ 
                  fontSize: chartWidth < 640 ? 8 : 10, 
                  fill: '#9CA3AF' 
                }}
                domain={yDomain}
                width={chartWidth < 640 ? 20 : 25}
                tickCount={10}
              />
              <Bar
                dataKey="itn"
                radius={[4, 4, 0, 0]}
                maxBarSize={chartWidth < 640 ? 20 : 40}
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`}
                    fill={getTemperatureColor(entry.itn)}
                  />
                ))}
                <LabelList
                  dataKey="itn"
                  position="top"
                  content={<CustomBarLabel />}
                />
                <LabelList
                  dataKey="date"
                  position="bottom"
                  content={<CustomDayLabel />}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="p-4 bg-gray-900 rounded-lg border border-gray-800">
        <h4 className="text-sm font-medium text-gray-300 mb-3 flex items-center gap-2">
          <Thermometer size={16} className="text-blue-400" />
          Échelle de températures adaptée aux prévisions
        </h4>
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(temperatureScale.length, 8)}, 1fr)` }}>
          {temperatureScale.map((temp) => (
            <div key={temp} className="flex flex-col items-center">
              <div 
                className="w-full h-8 rounded-lg border-2 border-white/20 shadow-lg"
                style={{ backgroundColor: getTemperatureColor(temp) }}
              />
              <span className="text-xs font-bold text-white mt-2 px-2 py-1 bg-gray-800 rounded-lg border border-gray-700">
                {temp}°C
              </span>
            </div>
          ))}
        </div>
        
        {/* Informations sur les données */}
        <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="text-center">
              <div className="text-gray-400">Minimum</div>
              <div className="text-blue-400 font-bold text-lg">
                {Math.min(...data.map(d => d.itn)).toFixed(1)}°C
              </div>
            </div>
            <div className="text-center">
              <div className="text-gray-400">Maximum</div>
              <div className="text-red-400 font-bold text-lg">
                {Math.max(...data.map(d => d.itn)).toFixed(1)}°C
              </div>
            </div>
            <div className="text-center">
              <div className="text-gray-400">Moyenne</div>
              <div className="text-yellow-400 font-bold text-lg">
                {(data.reduce((sum, d) => sum + d.itn, 0) / data.length).toFixed(1)}°C
              </div>
            </div>
            <div className="text-center">
              <div className="text-gray-400">Amplitude</div>
              <div className="text-purple-400 font-bold text-lg">
                {(Math.max(...data.map(d => d.itn)) - Math.min(...data.map(d => d.itn))).toFixed(1)}°C
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-3 bg-gray-900 rounded-lg border border-gray-800">
        <button
          onClick={() => exportITNData(data)}
          className="w-full flex items-center justify-center gap-2 text-blue-400 hover:text-blue-300 transition-colors duration-200 bg-gray-800/50 rounded-lg py-2"
        >
          <Download size={16} />
          <span className="text-sm font-medium">Exporter les données</span>
        </button>
      </div>
    </div>
  );
};