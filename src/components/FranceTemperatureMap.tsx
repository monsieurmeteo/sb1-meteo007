import React, { useState, useEffect } from 'react';
import { MapPin, Thermometer, RefreshCw, Download, Eye, EyeOff, Edit2, Check, X, AlertTriangle } from 'lucide-react';
import { getWeatherData } from '../services/weatherService';
import { getHeatProbability } from '../utils/weatherThresholds';
import { getHeatwaveProbability, findNearestDepartment, HEATWAVE_THRESHOLDS } from '../utils/heatwaveThresholds';
import html2canvas from 'html2canvas';
import { saveAs } from 'file-saver';

interface DepartmentData {
  code: string;
  name: string;
  lat: number;
  lng: number;
  temperature?: number; // TEMPÉRATURE MAXIMALE uniquement
  heatProbability?: number;
  heatwaveProbability?: number;
  heatwaveDetails?: string;
  loading?: boolean;
  error?: string;
}

// Données des départements français avec coordonnées précises
const FRENCH_DEPARTMENTS: DepartmentData[] = [
  // Auvergne-Rhône-Alpes
  { code: '01', name: 'Ain', lat: 46.1, lng: 5.3 },
  { code: '03', name: 'Allier', lat: 46.4, lng: 3.2 },
  { code: '07', name: 'Ardèche', lat: 44.7, lng: 4.4 },
  { code: '15', name: 'Cantal', lat: 45.0, lng: 2.7 },
  { code: '26', name: 'Drôme', lat: 44.7, lng: 5.2 },
  { code: '38', name: 'Isère', lat: 45.2, lng: 5.7 },
  { code: '42', name: 'Loire', lat: 45.7, lng: 4.2 },
  { code: '43', name: 'Haute-Loire', lat: 45.1, lng: 3.8 },
  { code: '63', name: 'Puy-de-Dôme', lat: 45.7, lng: 3.1 },
  { code: '69', name: 'Rhône', lat: 45.8, lng: 4.6 },
  { code: '73', name: 'Savoie', lat: 45.5, lng: 6.3 },
  { code: '74', name: 'Haute-Savoie', lat: 46.0, lng: 6.4 },

  // Bourgogne-Franche-Comté
  { code: '21', name: 'Côte-d\'Or', lat: 47.5, lng: 4.7 },
  { code: '25', name: 'Doubs', lat: 47.2, lng: 6.3 },
  { code: '39', name: 'Jura', lat: 46.7, lng: 5.7 },
  { code: '58', name: 'Nièvre', lat: 47.1, lng: 3.5 },
  { code: '70', name: 'Haute-Saône', lat: 47.6, lng: 6.1 },
  { code: '71', name: 'Saône-et-Loire', lat: 46.6, lng: 4.5 },
  { code: '89', name: 'Yonne', lat: 47.8, lng: 3.6 },
  { code: '90', name: 'Territoire de Belfort', lat: 47.6, lng: 6.9 },

  // Bretagne
  { code: '22', name: 'Côtes d\'Armor', lat: 48.5, lng: -2.8 },
  { code: '29', name: 'Finistère', lat: 48.2, lng: -4.1 },
  { code: '35', name: 'Ille-et-Vilaine', lat: 48.2, lng: -1.7 },
  { code: '56', name: 'Morbihan', lat: 47.9, lng: -2.8 },

  // Centre-Val de Loire
  { code: '18', name: 'Cher', lat: 47.1, lng: 2.4 },
  { code: '28', name: 'Eure-et-Loir', lat: 48.4, lng: 1.4 },
  { code: '36', name: 'Indre', lat: 46.8, lng: 1.7 },
  { code: '37', name: 'Indre-et-Loire', lat: 47.2, lng: 0.7 },
  { code: '41', name: 'Loir-et-Cher', lat: 47.6, lng: 1.4 },
  { code: '45', name: 'Loiret', lat: 47.9, lng: 2.2 },

  // Corse
  { code: '2A', name: 'Corse-du-Sud', lat: 41.9, lng: 8.9 },
  { code: '2B', name: 'Haute-Corse', lat: 42.4, lng: 9.2 },

  // Grand Est
  { code: '08', name: 'Ardennes', lat: 49.8, lng: 4.7 },
  { code: '10', name: 'Aube', lat: 48.3, lng: 4.1 },
  { code: '51', name: 'Marne', lat: 48.9, lng: 4.2 },
  { code: '52', name: 'Haute-Marne', lat: 48.1, lng: 5.1 },
  { code: '54', name: 'Meurthe-et-Moselle', lat: 48.7, lng: 6.2 },
  { code: '55', name: 'Meuse', lat: 49.0, lng: 5.4 },
  { code: '57', name: 'Moselle', lat: 49.1, lng: 6.7 },
  { code: '67', name: 'Bas-Rhin', lat: 48.6, lng: 7.5 },
  { code: '68', name: 'Haut-Rhin', lat: 47.9, lng: 7.3 },
  { code: '88', name: 'Vosges', lat: 48.2, lng: 6.4 },

  // Hauts-de-France
  { code: '02', name: 'Aisne', lat: 49.5, lng: 3.5 },
  { code: '59', name: 'Nord', lat: 50.6, lng: 3.1 },
  { code: '60', name: 'Oise', lat: 49.4, lng: 2.4 },
  { code: '62', name: 'Pas-de-Calais', lat: 50.5, lng: 2.5 },
  { code: '80', name: 'Somme', lat: 49.9, lng: 2.3 },

  // Île-de-France
  { code: '75', name: 'Paris', lat: 48.8566, lng: 2.3522 },
  { code: '77', name: 'Seine-et-Marne', lat: 48.6, lng: 3.0 },
  { code: '78', name: 'Yvelines', lat: 48.8, lng: 1.9 },
  { code: '91', name: 'Essonne', lat: 48.5, lng: 2.2 },
  { code: '92', name: 'Hauts-de-Seine', lat: 48.9, lng: 2.2 },
  { code: '93', name: 'Seine-St-Denis', lat: 48.9, lng: 2.4 },
  { code: '94', name: 'Val-de-Marne', lat: 48.7, lng: 2.4 },
  { code: '95', name: 'Val-D\'Oise', lat: 49.1, lng: 2.1 },

  // Normandie
  { code: '14', name: 'Calvados', lat: 49.1, lng: -0.4 },
  { code: '27', name: 'Eure', lat: 49.1, lng: 1.2 },
  { code: '50', name: 'Manche', lat: 49.1, lng: -1.3 },
  { code: '61', name: 'Orne', lat: 48.6, lng: 0.1 },
  { code: '76', name: 'Seine-Maritime', lat: 49.7, lng: 1.0 },

  // Nouvelle-Aquitaine
  { code: '16', name: 'Charente', lat: 45.9, lng: 0.3 },
  { code: '17', name: 'Charente-Maritime', lat: 45.9, lng: -0.9 },
  { code: '19', name: 'Corrèze', lat: 45.3, lng: 1.9 },
  { code: '23', name: 'Creuse', lat: 46.0, lng: 2.1 },
  { code: '24', name: 'Dordogne', lat: 45.1, lng: 0.7 },
  { code: '33', name: 'Gironde', lat: 44.8, lng: -0.6 },
  { code: '40', name: 'Landes', lat: 43.9, lng: -0.8 },
  { code: '47', name: 'Lot-et-Garonne', lat: 44.4, lng: 0.4 },
  { code: '64', name: 'Pyrénées-Atlantiques', lat: 43.3, lng: -0.7 },
  { code: '79', name: 'Deux-Sèvres', lat: 46.5, lng: -0.3 },
  { code: '86', name: 'Vienne', lat: 46.6, lng: 0.4 },
  { code: '87', name: 'Haute-Vienne', lat: 45.9, lng: 1.3 },

  // Occitanie
  { code: '09', name: 'Ariège', lat: 42.9, lng: 1.6 },
  { code: '11', name: 'Aude', lat: 43.1, lng: 2.4 },
  { code: '12', name: 'Aveyron', lat: 44.3, lng: 2.6 },
  { code: '30', name: 'Gard', lat: 44.0, lng: 4.2 },
  { code: '31', name: 'Haute-Garonne', lat: 43.4, lng: 1.3 },
  { code: '32', name: 'Gers', lat: 43.7, lng: 0.4 },
  { code: '34', name: 'Hérault', lat: 43.6, lng: 3.3 },
  { code: '46', name: 'Lot', lat: 44.6, lng: 1.6 },
  { code: '48', name: 'Lozère', lat: 44.5, lng: 3.5 },
  { code: '65', name: 'Hautes-Pyrénées', lat: 43.0, lng: 0.1 },
  { code: '66', name: 'Pyrénées-Orientales', lat: 42.6, lng: 2.5 },
  { code: '81', name: 'Tarn', lat: 43.8, lng: 2.2 },
  { code: '82', name: 'Tarn-et-Garonne', lat: 44.0, lng: 1.3 },

  // Pays de la Loire
  { code: '44', name: 'Loire-Atlantique', lat: 47.3, lng: -1.6 },
  { code: '49', name: 'Maine-et-Loire', lat: 47.4, lng: -0.5 },
  { code: '53', name: 'Mayenne', lat: 48.1, lng: -0.6 },
  { code: '72', name: 'Sarthe', lat: 48.0, lng: 0.2 },
  { code: '85', name: 'Vendée', lat: 46.7, lng: -1.4 },

  // Provence-Alpes-Côte d'Azur
  { code: '04', name: 'Alpes-de-Haute-Provence', lat: 44.1, lng: 6.2 },
  { code: '05', name: 'Hautes-Alpes', lat: 44.5598, lng: 6.0822 },
  { code: '06', name: 'Alpes-Maritimes', lat: 43.9, lng: 7.1 },
  { code: '13', name: 'Bouches-du-Rhône', lat: 43.5, lng: 5.1 },
  { code: '83', name: 'Var', lat: 43.4, lng: 6.2 },
  { code: '84', name: 'Vaucluse', lat: 44.0, lng: 5.2 },
];

// Fonction pour obtenir la couleur selon la température MAXIMALE avec seuils de chaleur
const getTemperatureColor = (temp: number, heatProb: number = 0, heatwaveProb: number = 0): string => {
  // Priorité aux alertes canicule (seuils officiels)
  if (heatwaveProb >= 90) return '#8B0000';    // Rouge très foncé (canicule confirmée)
  if (heatwaveProb >= 60) return '#DC143C';    // Rouge foncé (canicule probable)
  
  // Puis aux seuils de chaleur généraux
  if (heatProb >= 90 || temp >= 40) return '#FF4500';    // Rouge orangé (chaleur extrême)
  if (heatProb >= 70 || temp >= 35) return '#FF8C00';    // Orange (canicule)
  if (heatProb >= 50 || temp >= 30) return '#FFD700';    // Jaune (très chaud)
  if (heatProb >= 25 || temp >= 25) return '#ADFF2F';    // Vert clair (chaud)
  
  // Températures normales
  if (temp >= 20) return '#00FF7F';    // Vert (doux)
  if (temp >= 15) return '#00CED1';    // Turquoise (frais)
  if (temp >= 10) return '#4169E1';    // Bleu (froid)
  if (temp >= 5) return '#1E90FF';     // Bleu clair (très froid)
  if (temp >= 0) return '#0000FF';     // Bleu (glacial)
  return '#191970';                    // Bleu très foncé (gel)
};

// SVG de la carte de France (contours détaillés)
const FranceSVG = () => (
  <svg
    viewBox="0 0 1000 1000"
    className="absolute inset-0 w-full h-full"
    style={{ filter: 'drop-shadow(0 0 15px rgba(59, 130, 246, 0.4))' }}
  >
    {/* Contour de la France métropolitaine avec plus de détails */}
    <path
      d="M200,150 L250,120 L300,130 L350,140 L400,135 L450,140 L500,145 L550,150 L600,160 L650,170 L700,180 L750,200 L800,230 L830,270 L850,320 L860,370 L850,420 L840,470 L820,520 L800,570 L770,620 L740,670 L700,710 L650,740 L600,760 L550,770 L500,775 L450,770 L400,760 L350,740 L300,710 L250,670 L200,620 L170,570 L150,520 L140,470 L150,420 L160,370 L170,320 L180,270 L190,220 L200,170 Z"
      fill="rgba(59, 130, 246, 0.08)"
      stroke="rgba(59, 130, 246, 0.6)"
      strokeWidth="3"
    />
    
    {/* Corse avec position plus précise */}
    <path
      d="M850,650 L880,650 L890,680 L885,710 L875,730 L860,740 L845,735 L840,720 L845,700 L850,680 Z"
      fill="rgba(59, 130, 246, 0.08)"
      stroke="rgba(59, 130, 246, 0.6)"
      strokeWidth="2"
    />
    
    {/* Frontières régionales stylisées */}
    <g stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1.5" fill="none">
      <line x1="300" y1="150" x2="400" y2="400" />
      <line x1="500" y1="150" x2="500" y2="500" />
      <line x1="600" y1="200" x2="700" y2="450" />
      <line x1="400" y1="400" x2="600" y2="600" />
      <line x1="300" y1="500" x2="500" y2="700" />
      <line x1="700" y1="300" x2="800" y2="500" />
    </g>
    
    {/* Effet de relief subtil */}
    <defs>
      <radialGradient id="reliefGradient" cx="50%" cy="30%" r="70%">
        <stop offset="0%" stopColor="rgba(59, 130, 246, 0.1)" />
        <stop offset="100%" stopColor="rgba(59, 130, 246, 0.02)" />
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#reliefGradient)" />
  </svg>
);

export const FranceTemperatureMap: React.FC = () => {
  const [departments, setDepartments] = useState<DepartmentData[]>(FRENCH_DEPARTMENTS);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [showLabels, setShowLabels] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState('Carte des températures maximales avec seuils de chaleur - France');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentData | null>(null);
  const [viewMode, setViewMode] = useState<'temperature' | 'heat' | 'heatwave'>('temperature');
  const mapRef = React.useRef<HTMLDivElement>(null);

  // Fonction pour charger les données météo avec calcul des seuils
  const loadWeatherData = async () => {
    setLoading(true);
    setError(null);
    setProgress({ current: 0, total: FRENCH_DEPARTMENTS.length });

    const updatedDepartments = [...FRENCH_DEPARTMENTS];
    let delay = 2000; // Délai initial de 2 secondes pour éviter les limitations

    for (let i = 0; i < updatedDepartments.length; i++) {
      const dept = updatedDepartments[i];
      
      try {
        setProgress({ current: i + 1, total: FRENCH_DEPARTMENTS.length });
        
        // Récupérer les données météo
        const weatherData = await getWeatherData(dept.lat, dept.lng);
        
        // UTILISER UNIQUEMENT LA TEMPÉRATURE MAXIMALE DU JOUR
        const tempMax = weatherData.daily.temperature_2m_max[0];
        const tempMin = weatherData.daily.temperature_2m_min[0];
        
        // Calculer les probabilités de chaleur
        const heatProb = getHeatProbability(tempMax);
        
        // Calculer la probabilité de canicule avec seuils officiels
        const heatwaveData = getHeatwaveProbability(dept.lat, dept.lng, tempMax, tempMin);
        
        updatedDepartments[i] = {
          ...dept,
          temperature: tempMax, // Température maximale uniquement
          heatProbability: heatProb,
          heatwaveProbability: heatwaveData.probability,
          heatwaveDetails: heatwaveData.details,
          loading: false,
          error: undefined
        };

        // Mettre à jour l'état après chaque département
        setDepartments([...updatedDepartments]);

        // Attendre avant la prochaine requête
        if (i < updatedDepartments.length - 1) {
          await new Promise(resolve => setTimeout(resolve, delay));
        }

      } catch (error) {
        console.error(`Erreur pour ${dept.name} (${dept.code}):`, error);
        
        // Si c'est une erreur de limitation de débit, augmenter le délai
        if (error instanceof Error && error.message.includes('Trop de requêtes')) {
          delay = Math.min(delay * 1.5, 5000); // Augmenter progressivement jusqu'à 5s max
          console.log(`Limitation de débit détectée, nouveau délai: ${delay}ms`);
          
          // Réessayer une fois avec le nouveau délai
          try {
            await new Promise(resolve => setTimeout(resolve, delay));
            const weatherData = await getWeatherData(dept.lat, dept.lng);
            const tempMax = weatherData.daily.temperature_2m_max[0];
            const tempMin = weatherData.daily.temperature_2m_min[0];
            
            const heatProb = getHeatProbability(tempMax);
            const heatwaveData = getHeatwaveProbability(dept.lat, dept.lng, tempMax, tempMin);
            
            updatedDepartments[i] = {
              ...dept,
              temperature: tempMax,
              heatProbability: heatProb,
              heatwaveProbability: heatwaveData.probability,
              heatwaveDetails: heatwaveData.details,
              loading: false,
              error: undefined
            };
          } catch (retryError) {
            updatedDepartments[i] = {
              ...dept,
              loading: false,
              error: retryError instanceof Error ? retryError.message : 'Erreur inconnue'
            };
          }
        } else {
          updatedDepartments[i] = {
            ...dept,
            loading: false,
            error: error instanceof Error ? error.message : 'Erreur inconnue'
          };
        }

        setDepartments([...updatedDepartments]);
      }
    }

    setLoading(false);
    setProgress({ current: 0, total: 0 });
  };

  // Fonction d'export
  const exportMap = async () => {
    if (!mapRef.current) return;

    try {
      const canvas = await html2canvas(mapRef.current, {
        backgroundColor: '#000000',
        scale: 2,
        useCORS: true,
      });

      canvas.toBlob((blob) => {
        if (blob) {
          saveAs(blob, `carte_temperatures_seuils_france_${new Date().toISOString().split('T')[0]}.png`);
        }
      }, 'image/png');
    } catch (error) {
      console.error('Erreur lors de l\'export:', error);
      setError('Impossible d\'exporter la carte');
    }
  };

  // Calculer les statistiques selon le mode d'affichage
  const getStats = () => {
    const validDepartments = departments.filter(d => d.temperature !== undefined);
    
    if (validDepartments.length === 0) return null;

    switch (viewMode) {
      case 'heat':
        const heatValues = validDepartments.map(d => d.heatProbability || 0);
        return {
          min: Math.min(...heatValues),
          max: Math.max(...heatValues),
          avg: heatValues.reduce((a, b) => a + b, 0) / heatValues.length,
          unit: '%',
          label: 'Probabilité de chaleur'
        };
      case 'heatwave':
        const heatwaveValues = validDepartments.map(d => d.heatwaveProbability || 0);
        return {
          min: Math.min(...heatwaveValues),
          max: Math.max(...heatwaveValues),
          avg: heatwaveValues.reduce((a, b) => a + b, 0) / heatwaveValues.length,
          unit: '%',
          label: 'Probabilité de canicule'
        };
      default:
        const tempValues = validDepartments.map(d => d.temperature!);
        return {
          min: Math.min(...tempValues),
          max: Math.max(...tempValues),
          avg: tempValues.reduce((a, b) => a + b, 0) / tempValues.length,
          unit: '°C',
          label: 'Température maximale'
        };
    }
  };

  const stats = getStats();

  return (
    <div className="space-y-4">
      {/* En-tête avec contrôles */}
      <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-2">
            {isEditingTitle ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="px-2 py-1 bg-gray-800 border border-gray-700 rounded-lg text-white"
                />
                <button
                  onClick={() => setIsEditingTitle(false)}
                  className="p-1 text-green-400 hover:text-green-300"
                >
                  <Check size={16} />
                </button>
                <button
                  onClick={() => {
                    setIsEditingTitle(false);
                    setTitle('Carte des températures maximales avec seuils de chaleur - France');
                  }}
                  className="p-1 text-red-400 hover:text-red-300"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-bold text-white">{title}</h2>
                <button
                  onClick={() => setIsEditingTitle(true)}
                  className="p-1 text-gray-400 hover:text-gray-300"
                >
                  <Edit2 size={16} />
                </button>
              </>
            )}
          </div>
          
          <div className="flex flex-wrap gap-2">
            {/* Sélecteur de mode d'affichage */}
            <select
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as any)}
              className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg border border-gray-700 text-sm"
            >
              <option value="temperature">Températures</option>
              <option value="heat">Seuils de chaleur</option>
              <option value="heatwave">Seuils de canicule</option>
            </select>
            
            <button
              onClick={() => setShowLabels(!showLabels)}
              className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors duration-200"
            >
              {showLabels ? <EyeOff size={16} /> : <Eye size={16} />}
              <span className="text-sm">
                {showLabels ? 'Masquer' : 'Afficher'} labels
              </span>
            </button>
            
            <button
              onClick={loadWeatherData}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-lg transition-colors duration-200"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              <span className="text-sm">
                {loading ? 'Chargement...' : 'Actualiser'}
              </span>
            </button>
            
            <button
              onClick={exportMap}
              className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-200"
            >
              <Download size={16} />
              <span className="text-sm">Exporter</span>
            </button>
          </div>
        </div>

        {/* Barre de progression */}
        {loading && progress.total > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Chargement des données météo et calcul des seuils...</span>
              <span>{progress.current}/{progress.total}</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(progress.current / progress.total) * 100}%` }}
              />
            </div>
            {progress.current > 0 && (
              <div className="text-xs text-gray-500 mt-1">
                Traitement: {departments[progress.current - 1]?.name}
              </div>
            )}
          </div>
        )}

        {/* Statistiques */}
        {stats && (
          <div className="mt-4">
            <h4 className="text-sm font-medium text-gray-300 mb-2">{stats.label}</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">
                  {stats.min.toFixed(1)}{stats.unit}
                </div>
                <div className="text-xs text-gray-400">Minimum</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-400">
                  {stats.avg.toFixed(1)}{stats.unit}
                </div>
                <div className="text-xs text-gray-400">Moyenne</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-400">
                  {stats.max.toFixed(1)}{stats.unit}
                </div>
                <div className="text-xs text-gray-400">Maximum</div>
              </div>
            </div>
          </div>
        )}

        {/* Erreurs */}
        {error && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}
      </div>

      {/* Carte interactive */}
      <div 
        ref={mapRef}
        className="relative bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 rounded-lg border border-gray-800 overflow-hidden"
        style={{ height: '700px' }}
      >
        {/* Fond avec carte SVG de France */}
        <FranceSVG />
        
        {/* Grille de fond subtile */}
        <div className="absolute inset-0 opacity-10">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        
        {/* Points des départements */}
        {departments.map((dept) => {
          // Conversion des coordonnées géographiques en position sur la carte
          const x = ((dept.lng + 5.5) / 11) * 100; // Normalisation longitude
          const y = ((52.5 - dept.lat) / 11) * 100; // Normalisation latitude (inversée)
          
          // Déterminer la valeur à afficher selon le mode
          let displayValue: number | undefined;
          let displayUnit: string;
          let shouldPulse = false;
          
          switch (viewMode) {
            case 'heat':
              displayValue = dept.heatProbability;
              displayUnit = '%';
              shouldPulse = (dept.heatProbability || 0) >= 50;
              break;
            case 'heatwave':
              displayValue = dept.heatwaveProbability;
              displayUnit = '%';
              shouldPulse = (dept.heatwaveProbability || 0) >= 60;
              break;
            default:
              displayValue = dept.temperature;
              displayUnit = '°';
              shouldPulse = (dept.temperature || 0) >= 30;
          }
          
          return (
            <div
              key={dept.code}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-10"
              style={{
                left: `${Math.max(5, Math.min(95, x))}%`,
                top: `${Math.max(5, Math.min(95, y))}%`
              }}
              onClick={() => setSelectedDepartment(dept)}
              title={`${dept.name} (${dept.code}): ${
                displayValue !== undefined 
                  ? `${displayValue.toFixed(1)}${displayUnit}` 
                  : dept.error || 'Chargement...'
              }`}
            >
              {/* Point de température avec effet de pulsation */}
              <div 
                className={`w-6 h-6 rounded-full border-2 border-white shadow-lg transition-all duration-300 group-hover:scale-150 ${
                  dept.loading ? 'animate-pulse' : ''
                } ${shouldPulse ? 'animate-pulse' : ''}`}
                style={{ 
                  backgroundColor: dept.temperature !== undefined 
                    ? getTemperatureColor(dept.temperature, dept.heatProbability, dept.heatwaveProbability)
                    : dept.error 
                      ? '#DC2626' 
                      : '#6B7280',
                  boxShadow: dept.temperature !== undefined 
                    ? `0 0 20px ${getTemperatureColor(dept.temperature, dept.heatProbability, dept.heatwaveProbability)}80`
                    : '0 0 10px rgba(107, 114, 128, 0.5)'
                }}
              />
              
              {/* Cercle d'animation pour les alertes */}
              {shouldPulse && (
                <div 
                  className="absolute inset-0 rounded-full border-2 animate-ping"
                  style={{ 
                    borderColor: getTemperatureColor(dept.temperature || 0, dept.heatProbability, dept.heatwaveProbability),
                    animationDuration: (dept.heatwaveProbability || 0) >= 90 ? '0.5s' : '1s'
                  }}
                />
              )}
              
              {/* Icône d'alerte pour canicule confirmée */}
              {(dept.heatwaveProbability || 0) >= 90 && (
                <div className="absolute -top-2 -right-2">
                  <AlertTriangle size={12} className="text-red-400 animate-pulse" />
                </div>
              )}
              
              {/* Label avec code département et valeur */}
              {showLabels && (
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 text-center">
                  <div className="text-xs font-bold text-white bg-black/80 px-2 py-1 rounded-lg border border-gray-600">
                    {dept.code}
                  </div>
                  {displayValue !== undefined && (
                    <div 
                      className="text-xs font-bold text-white px-2 py-1 rounded-lg mt-1 border"
                      style={{ 
                        backgroundColor: `${getTemperatureColor(dept.temperature || 0, dept.heatProbability, dept.heatwaveProbability)}CC`,
                        borderColor: getTemperatureColor(dept.temperature || 0, dept.heatProbability, dept.heatwaveProbability)
                      }}
                    >
                      {displayValue.toFixed(1)}{displayUnit}
                    </div>
                  )}
                </div>
              )}
              
              {/* Tooltip détaillé */}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 px-3 py-2 bg-gray-800/95 backdrop-blur-sm text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-20 whitespace-nowrap border border-gray-600">
                <div className="font-bold text-blue-400">{dept.name}</div>
                <div className="text-gray-300">Département: {dept.code}</div>
                {dept.temperature !== undefined ? (
                  <div className="space-y-1">
                    <div className="text-white">
                      Température max: <span className="font-bold">{dept.temperature.toFixed(1)}°C</span>
                    </div>
                    {dept.heatProbability !== undefined && (
                      <div className="text-orange-400">
                        Seuil chaleur: <span className="font-bold">{dept.heatProbability}%</span>
                      </div>
                    )}
                    {dept.heatwaveProbability !== undefined && (
                      <div className="text-red-400">
                        Seuil canicule: <span className="font-bold">{dept.heatwaveProbability}%</span>
                      </div>
                    )}
                  </div>
                ) : dept.error ? (
                  <div className="text-red-400">Erreur: {dept.error}</div>
                ) : (
                  <div className="text-gray-400">Chargement...</div>
                )}
              </div>
            </div>
          );
        })}

        {/* Indicateur de chargement global */}
        {loading && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-30">
            <div className="bg-gray-800/90 backdrop-blur-sm rounded-lg p-6 border border-gray-600">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
                <div>
                  <div className="text-white font-medium">Chargement en cours...</div>
                  <div className="text-gray-400 text-sm">
                    {progress.current > 0 && `${progress.current}/${progress.total} départements`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal de détail du département */}
      {selectedDepartment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">
                {selectedDepartment.name} ({selectedDepartment.code})
              </h3>
              <button
                onClick={() => setSelectedDepartment(null)}
                className="text-gray-400 hover:text-gray-300"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {selectedDepartment.temperature !== undefined ? (
                <>
                  <div className="text-center">
                    <div 
                      className="w-16 h-16 rounded-full mx-auto mb-3 border-4 border-white shadow-lg"
                      style={{ backgroundColor: getTemperatureColor(
                        selectedDepartment.temperature, 
                        selectedDepartment.heatProbability, 
                        selectedDepartment.heatwaveProbability
                      ) }}
                    />
                    <div className="text-3xl font-bold text-white">
                      {selectedDepartment.temperature.toFixed(1)}°C
                    </div>
                    <div className="text-gray-400">Température maximale</div>
                  </div>
                  
                  {/* Seuils de chaleur */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-800/50 rounded-lg p-3">
                      <div className="text-orange-400 font-medium">Seuil de chaleur</div>
                      <div className="text-2xl font-bold text-white">
                        {selectedDepartment.heatProbability || 0}%
                      </div>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-3">
                      <div className="text-red-400 font-medium">Seuil de canicule</div>
                      <div className="text-2xl font-bold text-white">
                        {selectedDepartment.heatwaveProbability || 0}%
                      </div>
                    </div>
                  </div>

                  {/* Détails canicule */}
                  {selectedDepartment.heatwaveDetails && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                      <div className="text-red-400 font-medium mb-1">Analyse canicule</div>
                      <div className="text-sm text-gray-300">
                        {selectedDepartment.heatwaveDetails}
                      </div>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-gray-400">Latitude</div>
                      <div className="text-white">{selectedDepartment.lat.toFixed(4)}°</div>
                    </div>
                    <div>
                      <div className="text-gray-400">Longitude</div>
                      <div className="text-white">{selectedDepartment.lng.toFixed(4)}°</div>
                    </div>
                  </div>
                </>
              ) : selectedDepartment.error ? (
                <div className="text-center">
                  <div className="text-red-400 mb-2">Erreur de chargement</div>
                  <div className="text-gray-400 text-sm">{selectedDepartment.error}</div>
                </div>
              ) : (
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent mx-auto mb-2"></div>
                  <div className="text-gray-400">Chargement...</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Légende des couleurs selon le mode */}
      <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
        <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
          <Thermometer size={16} className="text-blue-400" />
          {viewMode === 'heat' && 'Échelle des seuils de chaleur'}
          {viewMode === 'heatwave' && 'Échelle des seuils de canicule (officiels)'}
          {viewMode === 'temperature' && 'Échelle des températures maximales'}
        </h3>
        
        {viewMode === 'temperature' && (
          <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
            {[
              { temp: -5, label: '≤ -5°C' },
              { temp: 0, label: '0°C' },
              { temp: 5, label: '5°C' },
              { temp: 10, label: '10°C' },
              { temp: 15, label: '15°C' },
              { temp: 20, label: '20°C' },
              { temp: 25, label: '25°C' },
              { temp: 30, label: '30°C' },
              { temp: 35, label: '35°C' },
              { temp: 40, label: '≥ 40°C' }
            ].map(({ temp, label }) => (
              <div key={temp} className="flex flex-col items-center">
                <div 
                  className="w-full h-8 rounded-lg border-2 border-white/20 shadow-lg"
                  style={{ backgroundColor: getTemperatureColor(temp) }}
                />
                <span className="text-xs text-gray-400 mt-1 text-center">
                  {label}
                </span>
              </div>
            ))}
          </div>
        )}

        {viewMode === 'heat' && (
          <div className="grid grid-cols-4 gap-2">
            {[
              { prob: 0, label: '0%', desc: 'Aucun risque' },
              { prob: 25, label: '25%', desc: 'Risque faible' },
              { prob: 50, label: '50%', desc: 'Risque modéré' },
              { prob: 90, label: '90%', desc: 'Risque élevé' }
            ].map(({ prob, label, desc }) => (
              <div key={prob} className="flex flex-col items-center">
                <div 
                  className="w-full h-8 rounded-lg border-2 border-white/20 shadow-lg"
                  style={{ backgroundColor: getTemperatureColor(25 + prob/2, prob) }}
                />
                <span className="text-xs text-gray-400 mt-1 text-center">
                  {label}
                </span>
                <span className="text-xs text-gray-500 text-center">
                  {desc}
                </span>
              </div>
            ))}
          </div>
        )}

        {viewMode === 'heatwave' && (
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-2">
              {[
                { prob: 0, label: '0%', desc: 'Aucune canicule' },
                { prob: 40, label: '40%', desc: 'Seuil nuit' },
                { prob: 60, label: '60%', desc: 'Seuil jour' },
                { prob: 90, label: '90%', desc: 'Canicule confirmée' }
              ].map(({ prob, label, desc }) => (
                <div key={prob} className="flex flex-col items-center">
                  <div 
                    className="w-full h-8 rounded-lg border-2 border-white/20 shadow-lg"
                    style={{ backgroundColor: getTemperatureColor(30, 0, prob) }}
                  />
                  <span className="text-xs text-gray-400 mt-1 text-center">
                    {label}
                  </span>
                  <span className="text-xs text-gray-500 text-center">
                    {desc}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-xs text-gray-500 bg-gray-800/50 rounded-lg p-2">
              <strong>Seuils officiels Météo-France :</strong> Basés sur les températures jour/nuit spécifiques à chaque département
            </div>
          </div>
        )}
        
        <div className="mt-4 text-xs text-gray-500 text-center">
          Cliquez sur un département pour voir les détails • Les alertes clignotent • 
          {viewMode === 'heatwave' && ' ⚠️ = Canicule confirmée'}
        </div>
      </div>
    </div>
  );
};

export default FranceTemperatureMap;