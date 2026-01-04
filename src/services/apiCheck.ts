import axios from 'axios';

export const checkApiStatus = async () => {
  try {
    const startTime = performance.now();
    
    // Faire une requête simple pour Paris
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: 48.8566,
        longitude: 2.3522,
        current: ['temperature', 'weathercode'].join(','),
        timezone: 'Europe/Paris'
      }
    });

    const endTime = performance.now();
    const responseTime = Math.round(endTime - startTime);

    return {
      status: 'ok',
      responseTime,
      data: response.data,
      message: `L'API fonctionne correctement (${responseTime}ms)`
    };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Erreur inconnue',
      error
    };
  }
};