import React, { useState, useEffect } from 'react';
import { Clock, Calendar, LineChart, AlertTriangle, Percent, Sun, BarChart, BarChart2, Map } from 'lucide-react';
import { CitySearch } from './components/CitySearch';
import { HourlyForecast } from './components/HourlyForecast';
import { WeatherSummaryWeek } from './components/WeatherSummaryWeek';
import { WeatherChart } from './components/WeatherChart';
import { WeatherAlerts } from './components/WeatherAlerts';
import { WeatherProbabilities } from './components/WeatherProbabilities';
import { WeatherRiskChart } from './components/WeatherRiskChart';
import { WeatherCard } from './components/WeatherCard';
import { WeatherDetailedCharts } from './components/WeatherDetailedCharts';
import { FranceTemperatureMap } from './components/FranceTemperatureMap';
import { ECMWFTestView } from './components/ECMWFTestView';
import { getWeatherData } from './services/weatherService';
import { WeatherData, City } from './types/weather';

function App() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'hourly' | 'daily' | 'week' | 'chart' | 'alerts' | 'probabilities' | 'risks' | 'details' | 'map' | 'ecmwf-test'>('week');
  const [selectedCity, setSelectedCity] = useState<City>({
    name: 'PARIS',
    latitude: 48.8566,
    longitude: 2.3522,
    postalCode: '75000'
  });
  const [daysToShow, setDaysToShow] = useState(() => {
    const saved = localStorage.getItem('weatherDaysToShow');
    return saved ? parseInt(saved) : 1;
  });

  useEffect(() => {
    localStorage.setItem('weatherDaysToShow', daysToShow.toString());
  }, [daysToShow]);

  const topTabs = [
    { id: 'hourly', icon: <Clock size={14} />, label: 'Horaire', shortLabel: 'Hor.' },
    { id: 'daily', icon: <Calendar size={14} />, label: '15 jours', shortLabel: '15j' },
    { id: 'week', icon: <Calendar size={14} />, label: 'Résumé', shortLabel: 'Rés.' },
    { id: 'chart', icon: <LineChart size={14} />, label: 'Graphiques', shortLabel: 'Graph' },
    { id: 'map', icon: <Map size={14} />, label: 'Carte France', shortLabel: 'Carte' },
    { id: 'ecmwf-test', icon: <AlertTriangle size={14} />, label: 'Test ECMWF', shortLabel: 'Test' }
  ] as const;

  const bottomTabs = [
    { id: 'probabilities', icon: <Percent size={14} />, label: 'Probabilités', shortLabel: 'Prob' },
    { id: 'risks', icon: <BarChart size={14} />, label: 'Risques', shortLabel: 'Risk' },
    { id: 'details', icon: <BarChart2 size={14} />, label: 'Détails', shortLabel: 'Det.' },
    { id: 'alerts', icon: <AlertTriangle size={14} />, label: 'Alertes', shortLabel: 'Alert' }
  ] as const;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getWeatherData(selectedCity.latitude, selectedCity.longitude);
        setWeatherData(data);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue';
        console.error('Error fetching weather data:', errorMessage);
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCity]);

  return (
    <div className="min-h-screen bg-black">
      <div className="min-h-screen transition-colors duration-200">
        <header className="bg-black/60 backdrop-blur-sm fixed top-0 left-0 right-0 z-10">
          <div className="container mx-auto px-4 py-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-blue-400 tracking-tight">
                  MONSIEUR METEO
                </h1>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-2 md:px-4 py-4 pt-14">
          <div className="flex items-center gap-1 max-w-xl mx-auto mb-3">
            <div className="flex-1">
              <CitySearch onCitySelect={(city) => {
                setSelectedCity({ ...city, name: city.name.toUpperCase() });
                setActiveTab('week');
              }} />
            </div>
            <select
              value={daysToShow}
              onChange={(e) => setDaysToShow(Number(e.target.value))}
              className="bg-black/40 backdrop-blur-sm text-white text-xs rounded-lg px-1.5 py-1.5 border border-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:ring-opacity-50 appearance-none cursor-pointer hover:bg-gray-800/50 transition-colors duration-200"
              style={{ width: '45px' }}
            >
              {[...Array(15)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}j
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3 sticky top-[2.75rem] z-10 bg-black/95 backdrop-blur-sm p-0.5 rounded-lg">
            <div className="space-y-0.5">
              <nav className="grid grid-cols-5 gap-0.5 bg-gray-900/80 rounded-lg p-0.5">
                {topTabs.map(({ id, icon, label, shortLabel }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex flex-col items-center gap-0.5 px-0.5 py-0.5 rounded-lg transition-all duration-200 ${
                      activeTab === id 
                        ? 'text-blue-400 bg-blue-500/10 scale-105' 
                        : 'text-gray-400 hover:bg-gray-800/50'
                    }`}
                  >
                    {icon}
                    <span className="hidden md:inline text-[9px]">{label}</span>
                    <span className="md:hidden text-[9px]">{shortLabel}</span>
                  </button>
                ))}
              </nav>
              <nav className="grid grid-cols-4 gap-0.5 bg-gray-900/80 rounded-lg p-0.5">
                {bottomTabs.map(({ id, icon, label, shortLabel }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex flex-col items-center gap-0.5 px-0.5 py-0.5 rounded-lg transition-all duration-200 ${
                      activeTab === id 
                        ? 'text-blue-400 bg-blue-500/10 scale-105' 
                        : 'text-gray-400 hover:bg-gray-800/50'
                    }`}
                  >
                    {icon}
                    <span className="hidden md:inline text-[9px]">{label}</span>
                    <span className="md:hidden text-[9px]">{shortLabel}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : error ? (
            <div className="bg-red-500/10 backdrop-blur-sm rounded-lg p-4 text-center">
              <p className="text-red-400">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors duration-200"
              >
                Réessayer
              </button>
            </div>
          ) : (
            <>
              {activeTab !== 'map' && (
                <div className="text-center mb-3">
                  <div className="flex items-center justify-center gap-2">
                    <h3 className="text-xl font-bold text-white">
                      {selectedCity.name}
                    </h3>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {activeTab === 'ecmwf-test' && (
                  <ECMWFTestView />
                )}

                {activeTab === 'map' && (
                  <FranceTemperatureMap />
                )}

                {weatherData && (
                  <>
                    {activeTab === 'week' && (
                      <WeatherSummaryWeek 
                        weatherData={weatherData} 
                        selectedCity={selectedCity}
                        daysToShow={daysToShow}
                      />
                    )}

                    {activeTab === 'hourly' && (
                      <HourlyForecast weatherData={weatherData} />
                    )}

                    {activeTab === 'daily' && (
                      <div className="grid grid-cols-1 gap-3">
                        {weatherData.daily.time.slice(0, daysToShow).map((date, index) => (
                          <WeatherCard
                            key={date}
                            date={date}
                            tempMax={weatherData.daily.temperature_2m_max[index]}
                            tempMin={weatherData.daily.temperature_2m_min[index]}
                            precipitation={weatherData.daily.precipitation_sum[index]}
                            windGusts={weatherData.daily.windgusts_10m_max[index]}
                            weatherCode={weatherData.hourly.weathercode[index * 24]}
                            weatherData={weatherData}
                            dayIndex={index}
                            selectedCity={selectedCity}
                          />
                        ))}
                      </div>
                    )}

                    {activeTab === 'chart' && (
                      <WeatherChart
                        data={weatherData.daily.time.slice(0, daysToShow).map((time, index) => ({
                          time,
                          temperature: weatherData.daily.temperature_2m_max[index],
                          precipitation: weatherData.daily.precipitation_sum[index],
                          windGusts: weatherData.daily.windgusts_10m_max[index],
                        }))}
                        weatherData={weatherData}
                      />
                    )}

                    {activeTab === 'probabilities' && (
                      <WeatherProbabilities 
                        weatherData={weatherData} 
                        cityCoordinates={{
                          latitude: selectedCity.latitude,
                          longitude: selectedCity.longitude
                        }}
                      />
                    )}

                    {activeTab === 'risks' && (
                      <WeatherRiskChart weatherData={weatherData} />
                    )}

                    {activeTab === 'details' && (
                      <WeatherDetailedCharts weatherData={weatherData} />
                    )}

                    {activeTab === 'alerts' && (
                      <WeatherAlerts weatherData={weatherData} disableAnimations={true} />
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;