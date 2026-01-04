import axios from 'axios';

interface ECMWFResponse {
  generationtime_ms: number;
  hourly: {
    time: string[];
  };
}

export const checkECMWFUpdates = async () => {
  const TEST_DURATION = 10; // Nombre de requêtes à faire
  const DELAY = 1000; // Délai entre chaque requête (1 seconde)
  const results: { timestamp: string; generationTime: number }[] = [];

  try {
    for (let i = 0; i < TEST_DURATION; i++) {
      const response = await axios.get<ECMWFResponse>('https://api.open-meteo.com/v1/ecmwf', {
        params: {
          latitude: 48.8566,
          longitude: 2.3522,
          hourly: 'temperature_2m',
          timezone: 'UTC',
          forecast_days: 1
        }
      });

      results.push({
        timestamp: new Date().toISOString(),
        generationTime: response.data.generationtime_ms
      });

      console.log(`Test ${i + 1}/${TEST_DURATION}:`, {
        requestTime: new Date().toLocaleString('fr-FR', { timeZone: 'UTC' }) + ' UTC',
        generationTime: response.data.generationtime_ms + 'ms'
      });

      // Attendre avant la prochaine requête
      await new Promise(resolve => setTimeout(resolve, DELAY));
    }

    console.log('\nRésultats des tests:');
    console.table(results);

  } catch (error) {
    console.error('Erreur lors de la vérification:', error);
  }
};