import React, { useState, useRef, useEffect } from 'react';
import { Download, Edit2, Check, X, Clock } from 'lucide-react';
import html2canvas from 'html2canvas';
import { saveAs } from 'file-saver';

interface Department {
  code: string;
  name: string;
  center: [number, number];
  alertLevel: 'green' | 'orange' | 'red' | 'violet' | 'extreme';
  alertType: 'wind' | 'rain' | 'storm' | 'snow' | 'avalanche' | 'flood' | 'heat' | 'cold' | 'fog' | null;
}

const ALERT_COLORS = {
  green: '#22c55e',
  orange: '#f97316',
  red: '#ef4444',
  violet: '#8b5cf6',
  extreme: '#d946ef'
};

const ALERT_TYPES = {
  wind: { label: 'Vent', color: '#a78bfa', icon: '💨' },
  rain: { label: 'Pluie-inondation', color: '#38bdf8', icon: '🌧️' },
  storm: { label: 'Orages', color: '#fbbf24', icon: '⛈️' },
  snow: { label: 'Neige-verglas', color: '#93c5fd', icon: '❄️' },
  avalanche: { label: 'Avalanches', color: '#f9a8d4', icon: '🏔️' },
  flood: { label: 'Crues', color: '#2dd4bf', icon: '🌊' },
  heat: { label: 'Fortes chaleurs', color: '#f87171', icon: '🌡️' },
  cold: { label: 'Vague de froid', color: '#60a5fa', icon: '🥶' },
  fog: { label: 'Brouillards', color: '#9ca3af', icon: '🌫️' }
} as const;

// Coordonnées des départements français (en pourcentage de la carte)
const DEPARTMENTS: Omit<Department, 'alertLevel' | 'alertType'>[] = [
  // Île-de-France
  { code: '75', name: 'Paris', center: [48.8566, 2.3522] },
  { code: '77', name: 'Seine-et-Marne', center: [48.6, 3] },
  { code: '78', name: 'Yvelines', center: [48.8, 1.9] },
  { code: '91', name: 'Essonne', center: [48.5, 2.2] },
  { code: '92', name: 'Hauts-de-Seine', center: [48.9, 2.2] },
  { code: '93', name: 'Seine-Saint-Denis', center: [48.9, 2.4] },
  { code: '94', name: 'Val-de-Marne', center: [48.7, 2.4] },
  { code: '95', name: "Val-d'Oise", center: [49.1, 2.1] },

  // Hauts-de-France
  { code: '02', name: 'Aisne', center: [49.5, 3.5] },
  { code: '59', name: 'Nord', center: [50.6, 3.1] },
  { code: '60', name: 'Oise', center: [49.4, 2.4] },
  { code: '62', name: 'Pas-de-Calais', center: [50.5, 2.5] },
  { code: '80', name: 'Somme', center: [49.9, 2.3] },

  // Grand Est
  { code: '08', name: 'Ardennes', center: [49.8, 4.7] },
  { code: '10', name: 'Aube', center: [48.3, 4.1] },
  { code: '51', name: 'Marne', center: [48.9, 4.2] },
  { code: '52', name: 'Haute-Marne', center: [48.1, 5.1] },
  { code: '54', name: 'Meurthe-et-Moselle', center: [48.7, 6.2] },
  { code: '55', name: 'Meuse', center: [49.0, 5.4] },
  { code: '57', name: 'Moselle', center: [49.1, 6.7] },
  { code: '67', name: 'Bas-Rhin', center: [48.6, 7.5] },
  { code: '68', name: 'Haut-Rhin', center: [47.9, 7.3] },
  { code: '88', name: 'Vosges', center: [48.2, 6.4] },

  // Normandie
  { code: '14', name: 'Calvados', center: [49.1, -0.4] },
  { code: '27', name: 'Eure', center: [49.1, 1.2] },
  { code: '50', name: 'Manche', center: [49.1, -1.3] },
  { code: '61', name: 'Orne', center: [48.6, 0.1] },
  { code: '76', name: 'Seine-Maritime', center: [49.7, 1.0] },

  // Bretagne
  { code: '22', name: "Côtes-d'Armor", center: [48.5, -2.8] },
  { code: '29', name: 'Finistère', center: [48.2, -4.1] },
  { code: '35', name: 'Ille-et-Vilaine', center: [48.2, -1.7] },
  { code: '56', name: 'Morbihan', center: [47.9, -2.8] },

  // Pays de la Loire
  { code: '44', name: 'Loire-Atlantique', center: [47.3, -1.6] },
  { code: '49', name: 'Maine-et-Loire', center: [47.4, -0.5] },
  { code: '53', name: 'Mayenne', center: [48.1, -0.6] },
  { code: '72', name: 'Sarthe', center: [48.0, 0.2] },
  { code: '85', name: 'Vendée', center: [46.7, -1.4] },

  // Centre-Val de Loire
  { code: '18', name: 'Cher', center: [47.1, 2.4] },
  { code: '28', name: 'Eure-et-Loir', center: [48.4, 1.4] },
  { code: '36', name: 'Indre', center: [46.8, 1.7] },
  { code: '37', name: 'Indre-et-Loire', center: [47.2, 0.7] },
  { code: '41', name: 'Loir-et-Cher', center: [47.6, 1.4] },
  { code: '45', name: 'Loiret', center: [47.9, 2.2] },

  // Bourgogne-Franche-Comté
  { code: '21', name: "Côte-d'Or", center: [47.5, 4.7] },
  { code: '25', name: 'Doubs', center: [47.2, 6.3] },
  { code: '39', name: 'Jura', center: [46.7, 5.7] },
  { code: '58', name: 'Nièvre', center: [47.1, 3.5] },
  { code: '70', name: 'Haute-Saône', center: [47.6, 6.1] },
  { code: '71', name: 'Saône-et-Loire', center: [46.6, 4.5] },
  { code: '89', name: 'Yonne', center: [47.8, 3.6] },
  { code: '90', name: 'Territoire de Belfort', center: [47.6, 6.9] },

  // Nouvelle-Aquitaine
  { code: '16', name: 'Charente', center: [45.9, 0.3] },
  { code: '17', name: 'Charente-Maritime', center: [45.9, -0.9] },
  { code: '19', name: 'Corrèze', center: [45.3, 1.9] },
  { code: '23', name: 'Creuse', center: [46.0, 2.1] },
  { code: '24', name: 'Dordogne', center: [45.1, 0.7] },
  { code: '33', name: 'Gironde', center: [44.8, -0.6] },
  { code: '40', name: 'Landes', center: [43.9, -0.8] },
  { code: '47', name: 'Lot-et-Garonne', center: [44.4, 0.4] },
  { code: '64', name: 'Pyrénées-Atlantiques', center: [43.3, -0.7] },
  { code: '79', name: 'Deux-Sèvres', center: [46.5, -0.3] },
  { code: '86', name: 'Vienne', center: [46.6, 0.4] },
  { code: '87', name: 'Haute-Vienne', center: [45.9, 1.3] },

  // Occitanie
  { code: '09', name: 'Ariège', center: [42.9, 1.6] },
  { code: '11', name: 'Aude', center: [43.1, 2.4] },
  { code: '12', name: 'Aveyron', center: [44.3, 2.6] },
  { code: '30', name: 'Gard', center: [44.0, 4.2] },
  { code: '31', name: 'Haute-Garonne', center: [43.4, 1.3] },
  { code: '32', name: 'Gers', center: [43.7, 0.4] },
  { code: '34', name: 'Hérault', center: [43.6, 3.3] },
  { code: '46', name: 'Lot', center: [44.6, 1.6] },
  { code: '48', name: 'Lozère', center: [44.5, 3.5] },
  { code: '65', name: 'Hautes-Pyrénées', center: [43.0, 0.1] },
  { code: '66', name: 'Pyrénées-Orientales', center: [42.6, 2.5] },
  { code: '81', name: 'Tarn', center: [43.8, 2.2] },
  { code: '82', name: 'Tarn-et-Garonne', center: [44.0, 1.3] },

  // Auvergne-Rhône-Alpes
  { code: '01', name: 'Ain', center: [46.1, 5.3] },
  { code: '03', name: 'Allier', center: [46.4, 3.2] },
  { code: '07', name: 'Ardèche', center: [44.7, 4.4] },
  { code: '15', name: 'Cantal', center: [45.0, 2.7] },
  { code: '26', name: 'Drôme', center: [44.7, 5.2] },
  { code: '38', name: 'Isère', center: [45.2, 5.7] },
  { code: '42', name: 'Loire', center: [45.7, 4.2] },
  { code: '43', name: 'Haute-Loire', center: [45.1, 3.8] },
  { code: '63', name: 'Puy-de-Dôme', center: [45.7, 3.1] },
  { code: '69', name: 'Rhône', center: [45.8, 4.6] },
  { code: '73', name: 'Savoie', center: [45.5, 6.3] },
  { code: '74', name: 'Haute-Savoie', center: [46.0, 6.4] },

  // Provence-Alpes-Côte d'Azur
  { code: '04', name: 'Alpes-de-Haute-Provence', center: [44.1, 6.2] },
  { code: '05', name: 'Hautes-Alpes', center: [44.6, 6.3] },
  { code: '06', name: 'Alpes-Maritimes', center: [43.9, 7.1] },
  { code: '13', name: 'Bouches-du-Rhône', center: [43.5, 5.1] },
  { code: '83', name: 'Var', center: [43.4, 6.2] },
  { code: '84', name: 'Vaucluse', center: [44.0, 5.2] },

  // Corse
  { code: '2A', name: 'Corse-du-Sud', center: [41.9, 8.9] },
  { code: '2B', name: 'Haute-Corse', center: [42.4, 9.2] }
];

export const WeatherMap: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [title, setTitle] = useState('Carte des alertes météo');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize departments with mock data
    const initialDepartments = DEPARTMENTS.map(dept => ({
      ...dept,
      alertLevel: 'green' as const,
      alertType: null
    }));
    setDepartments(initialDepartments);
  }, []);

  const handleExport = async () => {
    if (!mapRef.current) return;

    try {
      const canvas = await html2canvas(mapRef.current, {
        backgroundColor: '#000000',
        scale: 2,
      });

      canvas.toBlob((blob) => {
        if (blob) {
          saveAs(blob, 'carte-meteo-france.jpg');
        }
      }, 'image/jpeg', 0.95);
    } catch (error) {
      console.error('Erreur lors de l\'export:', error);
    }
  };

  const handleDepartmentClick = (department: Department) => {
    setSelectedDepartment(department);
  };

  const updateDepartment = (code: string, updates: Partial<Department>) => {
    setDepartments(deps => 
      deps.map(dep => 
        dep.code === code ? { ...dep, ...updates } : dep
      )
    );
  };

  return (
    <div className="space-y-4">
      {/* En-tête */}
      <div className="flex items-center justify-between">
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
                  setTitle('Carte des alertes météo');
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
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors duration-200"
        >
          <Download size={16} />
          <span>Exporter</span>
        </button>
      </div>

      {/* Carte */}
      <div 
        ref={mapRef}
        className="relative bg-gray-900 rounded-lg border border-gray-800 p-4"
        style={{ height: '600px' }}
      >
        {/* SVG de la carte de France */}
        <div className="absolute inset-0 bg-center bg-contain bg-no-repeat"
          style={{ 
            backgroundImage: 'url("https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.svg")',
            filter: 'invert(1) opacity(0.15)'
          }}
        />

        {/* Points d'alerte */}
        {departments.map(department => (
          <div
            key={department.code}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform duration-200 hover:scale-110"
            style={{
              left: `${department.center[1] * 10 + 50}%`,
              top: `${(50 - department.center[0]) * 10 + 50}%`
            }}
            onClick={() => handleDepartmentClick(department)}
          >
            <div 
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: ALERT_COLORS[department.alertLevel] }}
            >
              {department.alertType && (
                <span className="text-sm">{ALERT_TYPES[department.alertType].icon}</span>
              )}
            </div>
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1">
              <span className="text-xs text-gray-400">{department.code}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Panneau de configuration du département */}
      {selectedDepartment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-4 max-w-md w-full">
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
              {/* Niveau d'alerte */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Niveau d'alerte
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {(['green', 'orange', 'red', 'violet', 'extreme'] as const).map(level => (
                    <button
                      key={level}
                      className={`h-8 rounded-lg border-2 transition-colors duration-200 ${
                        selectedDepartment.alertLevel === level
                          ? 'border-white'
                          : 'border-transparent'
                      }`}
                      style={{ backgroundColor: ALERT_COLORS[level] }}
                      onClick={() => updateDepartment(selectedDepartment.code, { alertLevel: level })}
                    />
                  ))}
                </div>
              </div>

              {/* Type d'alerte */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Type d'alerte
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(ALERT_TYPES).map(([type, info]) => (
                    <button
                      key={type}
                      className={`p-2 rounded-lg border ${
                        selectedDepartment.alertType === type
                          ? 'border-blue-500 bg-blue-500/20'
                          : 'border-gray-700 hover:border-gray-600'
                      }`}
                      onClick={() => updateDepartment(selectedDepartment.code, { 
                        alertType: selectedDepartment.alertType === type ? null : type as Department['alertType']
                      })}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-lg">{info.icon}</span>
                        <span className="text-xs text-gray-400">{info.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Légende */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
          <h3 className="text-sm font-medium text-white mb-3">Niveaux d'alerte</h3>
          <div className="space-y-2">
            {Object.entries(ALERT_COLORS).map(([level, color]) => (
              <div key={level} className="flex items-center gap-2">
                <div 
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="text-sm text-gray-300 capitalize">{level}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
          <h3 className="text-sm font-medium text-white mb-3">Types d'alerte</h3>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(ALERT_TYPES).map(([type, info]) => (
              <div key={type} className="flex flex-col items-center gap-1">
                <span className="text-lg">{info.icon}</span>
                <span className="text-[10px] text-gray-400 text-center">
                  {info.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherMap;