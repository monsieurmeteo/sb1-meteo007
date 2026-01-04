import axios from 'axios';

const BASE_URL = 'https://api.sunrise-sunset.org/json';

export const getSunData = async (lat: number, lng: number) => {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        lat,
        lng,
        formatted: 0
      }
    });
    return response.data.results;
  } catch (error) {
    console.error('Erreur lors de la récupération des données solaires:', error);
    throw new Error('Impossible de récupérer les données solaires');
  }
};