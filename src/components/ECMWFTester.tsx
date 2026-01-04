import React, { useState } from 'react';
import { Play, RefreshCw, CheckCircle, XCircle, Clock, Zap } from 'lucide-react';
import { verifyECMWFAPI, displayResults } from '../services/ecmwfVerification';

interface TestResult {
  endpoint: string;
  status: 'success' | 'error';
  data?: any;
  error?: string;
  responseTime?: number;
}

export const ECMWFTester: React.FC = () => {
  const [results, setResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentTest, setCurrentTest] = useState<string>('');

  const runTests = async () => {
    setLoading(true);
    setResults([]);
    setCurrentTest('Initialisation des tests...');

    try {
      const testResults = await verifyECMWFAPI();
      setResults(testResults);
      displayResults(testResults);
    } catch (error) {
      console.error('Erreur lors des tests:', error);
    } finally {
      setLoading(false);
      setCurrentTest('');
    }
  };

  const getStatusIcon = (status: 'success' | 'error') => {
    return status === 'success' ? 
      <CheckCircle className="text-green-400" size={20} /> : 
      <XCircle className="text-red-400" size={20} />;
  };

  const getStatusColor = (status: 'success' | 'error') => {
    return status === 'success' ? 'border-green-500/30 bg-green-500/10' : 'border-red-500/30 bg-red-500/10';
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white mb-2">
              Vérification API ECMWF
            </h2>
            <p className="text-gray-400 text-sm">
              Test des différents endpoints pour accéder aux données du modèle ECMWF
            </p>
          </div>
          <button
            onClick={runTests}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-lg transition-colors duration-200"
          >
            {loading ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <Play size={16} />
            )}
            {loading ? 'Test en cours...' : 'Lancer les tests'}
          </button>
        </div>

        {loading && currentTest && (
          <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <p className="text-blue-400 text-sm">{currentTest}</p>
          </div>
        )}
      </div>

      {/* Résultats */}
      {results.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">Résultats des tests</h3>
          
          {results.map((result, index) => (
            <div
              key={index}
              className={`bg-gray-900 rounded-lg p-4 border ${getStatusColor(result.status)}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {getStatusIcon(result.status)}
                  <div>
                    <h4 className="font-medium text-white">{result.endpoint}</h4>
                    <p className={`text-sm ${result.status === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                      {result.status === 'success' ? 'Succès' : 'Échec'}
                    </p>
                  </div>
                </div>
                
                {result.responseTime && (
                  <div className="flex items-center gap-1 text-gray-400">
                    <Clock size={14} />
                    <span className="text-sm">{result.responseTime}ms</span>
                  </div>
                )}
              </div>

              {result.status === 'success' && result.data ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <div className="text-xs text-gray-400 mb-1">Jours de données</div>
                    <div className="text-lg font-bold text-white">{result.data.dailyDays}</div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <div className="text-xs text-gray-400 mb-1">Heures de données</div>
                    <div className="text-lg font-bold text-white">{result.data.hourlyHours}</div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <div className="text-xs text-gray-400 mb-1">Première température</div>
                    <div className="text-lg font-bold text-blue-400">
                      {result.data.firstDailyTemp?.toFixed(1) || 'N/A'}°C
                    </div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <div className="text-xs text-gray-400 mb-1">Temps génération</div>
                    <div className="text-lg font-bold text-purple-400">
                      {result.data.generationTime || 'N/A'}ms
                    </div>
                  </div>
                </div>
              ) : result.error && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <p className="text-red-400 text-sm">{result.error}</p>
                </div>
              )}
            </div>
          ))}

          {/* Recommandations */}
          {results.some(r => r.status === 'success') && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="text-green-400" size={20} />
                <h4 className="font-medium text-green-400">Recommandations</h4>
              </div>
              
              <div className="space-y-2">
                {(() => {
                  const successfulTests = results.filter(r => r.status === 'success');
                  const fastest = successfulTests.reduce((prev, current) => 
                    (current.responseTime || Infinity) < (prev.responseTime || Infinity) ? current : prev
                  );
                  
                  return (
                    <div>
                      <p className="text-green-300 text-sm mb-2">
                        <strong>Endpoint le plus rapide :</strong> {fastest.endpoint} ({fastest.responseTime}ms)
                      </p>
                      
                      {fastest.endpoint.includes('endpoint dédié') ? (
                        <div className="bg-green-500/10 rounded-lg p-3">
                          <p className="text-green-300 text-sm">
                            ✅ <strong>Utilisez l'endpoint dédié ECMWF :</strong><br/>
                            <code className="bg-gray-800 px-2 py-1 rounded text-xs">
                              https://api.open-meteo.com/v1/ecmwf
                            </code>
                          </p>
                        </div>
                      ) : fastest.endpoint.includes('model=ecmwf_ifs04') ? (
                        <div className="bg-yellow-500/10 rounded-lg p-3">
                          <p className="text-yellow-300 text-sm">
                            ⚠️ <strong>Le paramètre model=ecmwf_ifs04 fonctionne</strong><br/>
                            Mais l'endpoint dédié pourrait être plus fiable.
                          </p>
                        </div>
                      ) : (
                        <div className="bg-red-500/10 rounded-lg p-3">
                          <p className="text-red-300 text-sm">
                            ❌ <strong>Le paramètre model=ecmwf_ifs04 ne semble pas fonctionner</strong><br/>
                            Utilisez l'endpoint dédié ECMWF à la place.
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Documentation */}
      <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
        <h3 className="text-lg font-semibold text-white mb-4">Documentation</h3>
        <div className="space-y-4 text-sm text-gray-300">
          <div>
            <h4 className="font-medium text-white mb-2">Endpoints testés :</h4>
            <ul className="space-y-2 ml-4">
              <li>• <code className="bg-gray-800 px-2 py-1 rounded">https://api.open-meteo.com/v1/ecmwf</code> - Endpoint dédié ECMWF</li>
              <li>• <code className="bg-gray-800 px-2 py-1 rounded">https://api.open-meteo.com/v1/forecast?model=ecmwf_ifs04</code> - Paramètre model</li>
              <li>• <code className="bg-gray-800 px-2 py-1 rounded">https://api.open-meteo.com/v1/forecast?model=ecmwf_ifs</code> - Paramètre model alternatif</li>
              <li>• <code className="bg-gray-800 px-2 py-1 rounded">https://api.open-meteo.com/v1/forecast</code> - Endpoint par défaut</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-white mb-2">Paramètres testés :</h4>
            <ul className="space-y-1 ml-4">
              <li>• Coordonnées : Paris (48.8566, 2.3522)</li>
              <li>• Prévisions : 15 jours</li>
              <li>• Timezone : Europe/Paris</li>
              <li>• Variables : température, précipitations</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};