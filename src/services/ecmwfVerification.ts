import axios from 'axios';

interface ECMWFTestResult {
  endpoint: string;
  status: 'success' | 'error';
  data?: any;
  error?: string;
  responseTime?: number;
}

export const verifyECMWFAPI = async (): Promise<ECMWFTestResult[]> => {
  const results: ECMWFTestResult[] = [];
  
  // Test des différents endpoints ECMWF disponibles
  const testCases = [
    {
      name: 'ECMWF IFS (endpoint dédié)',
      url: 'https://api.open-meteo.com/v1/ecmwf',
      params: {
        latitude: 48.8566,
        longitude: 2.3522,
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum',
        hourly: 'temperature_2m,precipitation',
        forecast_days: 15,
        timezone: 'Europe/Paris'
      }
    },
    {
      name: 'Forecast général avec model=ecmwf_ifs04',
      url: 'https://api.open-meteo.com/v1/forecast',
      params: {
        latitude: 48.8566,
        longitude: 2.3522,
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum',
        hourly: 'temperature_2m,precipitation',
        forecast_days: 15,
        timezone: 'Europe/Paris',
        model: 'ecmwf_ifs04'
      }
    },
    {
      name: 'Forecast général avec model=ecmwf_ifs',
      url: 'https://api.open-meteo.com/v1/forecast',
      params: {
        latitude: 48.8566,
        longitude: 2.3522,
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum',
        hourly: 'temperature_2m,precipitation',
        forecast_days: 15,
        timezone: 'Europe/Paris',
        model: 'ecmwf_ifs'
      }
    },
    {
      name: 'Forecast général sans modèle (défaut)',
      url: 'https://api.open-meteo.com/v1/forecast',
      params: {
        latitude: 48.8566,
        longitude: 2.3522,
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum',
        hourly: 'temperature_2m,precipitation',
        forecast_days: 15,
        timezone: 'Europe/Paris'
      }
    }
  ];

  for (const testCase of testCases) {
    try {
      console.log(`\n🧪 Test: ${testCase.name}`);
      console.log(`📍 URL: ${testCase.url}`);
      console.log(`⚙️ Params:`, testCase.params);
      
      const startTime = performance.now();
      
      const response = await axios.get(testCase.url, {
        params: testCase.params,
        timeout: 10000
      });
      
      const endTime = performance.now();
      const responseTime = Math.round(endTime - startTime);
      
      console.log(`✅ Succès (${responseTime}ms)`);
      console.log(`📊 Données reçues:`, {
        elevation: response.data.elevation,
        dailyDays: response.data.daily?.time?.length || 0,
        hourlyHours: response.data.hourly?.time?.length || 0,
        generationTime: response.data.generationtime_ms
      });
      
      results.push({
        endpoint: testCase.name,
        status: 'success',
        data: {
          elevation: response.data.elevation,
          dailyDays: response.data.daily?.time?.length || 0,
          hourlyHours: response.data.hourly?.time?.length || 0,
          generationTime: response.data.generationtime_ms,
          firstDailyTemp: response.data.daily?.temperature_2m_max?.[0],
          firstHourlyTemp: response.data.hourly?.temperature_2m?.[0]
        },
        responseTime
      });
      
    } catch (error) {
      console.log(`❌ Erreur:`, error);
      
      let errorMessage = 'Erreur inconnue';
      if (axios.isAxiosError(error)) {
        errorMessage = `${error.response?.status || 'Network'}: ${error.response?.data?.reason || error.message}`;
      }
      
      results.push({
        endpoint: testCase.name,
        status: 'error',
        error: errorMessage
      });
    }
    
    // Attendre 1 seconde entre chaque test pour éviter les limitations
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  return results;
};

export const displayResults = (results: ECMWFTestResult[]) => {
  console.log('\n📋 RÉSUMÉ DES TESTS ECMWF');
  console.log('='.repeat(50));
  
  results.forEach((result, index) => {
    console.log(`\n${index + 1}. ${result.endpoint}`);
    console.log(`   Status: ${result.status === 'success' ? '✅' : '❌'} ${result.status.toUpperCase()}`);
    
    if (result.status === 'success' && result.data) {
      console.log(`   Temps de réponse: ${result.responseTime}ms`);
      console.log(`   Jours de données: ${result.data.dailyDays}`);
      console.log(`   Heures de données: ${result.data.hourlyHours}`);
      console.log(`   Première température: ${result.data.firstDailyTemp}°C`);
      console.log(`   Temps de génération: ${result.data.generationTime}ms`);
    } else {
      console.log(`   Erreur: ${result.error}`);
    }
  });
  
  // Recommandations
  console.log('\n💡 RECOMMANDATIONS');
  console.log('='.repeat(50));
  
  const successfulTests = results.filter(r => r.status === 'success');
  
  if (successfulTests.length === 0) {
    console.log('❌ Aucun endpoint ECMWF ne fonctionne actuellement');
  } else {
    console.log('✅ Endpoints fonctionnels:');
    successfulTests.forEach(test => {
      console.log(`   - ${test.endpoint} (${test.responseTime}ms)`);
    });
    
    // Trouver le plus rapide
    const fastest = successfulTests.reduce((prev, current) => 
      (current.responseTime || Infinity) < (prev.responseTime || Infinity) ? current : prev
    );
    
    console.log(`\n🚀 Endpoint le plus rapide: ${fastest.endpoint} (${fastest.responseTime}ms)`);
  }
};