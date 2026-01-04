import React, { useState, useEffect } from 'react';
import { City } from '../types/weather';
import { getMultiModelData } from '../services/multiModelService';
import { RefreshCw } from 'lucide-react';

interface MultiModelViewProps {
  city: City;
}

export const MultiModelView: React.FC<MultiModelViewProps> = ({ city }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const multiModelData = await getMultiModelData(city.latitude, city.longitude);
        console.log('Données multimodèles:', multiModelData);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue';
        console.error('Error fetching multi-model data:', errorMessage);
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [city]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent"></div>
          <p className="text-gray-400">Chargement des données multimodèles...</p>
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
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <RefreshCw size={16} />
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
      <h2 className="text-lg font-semibold text-white mb-4">
        Comparaison des modèles météorologiques
      </h2>
      <p className="text-gray-400">
        Cette fonctionnalité est en cours de développement. Elle permettra de comparer les prévisions
        de différents modèles météorologiques pour une meilleure analyse.
      </p>
    </div>
  );
};