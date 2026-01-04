import axios from 'axios';

const BASE_URL = 'http://api.openweathermap.org/data/2.5/air_pollution';

export const getAirQuality = async (lat: number, lon: number) => {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        lat,
        lon,
        appid: process.env.OPENWEATHER_API_KEY
      }
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération de la qualité de l\'air:', error);
    throw new Error('Impossible de récupérer les données de qualité de l\'air');
  }
};