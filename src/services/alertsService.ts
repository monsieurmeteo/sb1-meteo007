import axios from 'axios';

const BASE_URL = 'https://api.weather.gov/alerts/active';

export const getWeatherAlerts = async (area: string) => {
  try {
    const response = await axios.get(`${BASE_URL}/area/${area}`);
    return response.data.features;
  } catch (error) {
    console.error('Erreur lors de la récupération des alertes:', error);
    throw new Error('Impossible de récupérer les alertes météo');
  }
};