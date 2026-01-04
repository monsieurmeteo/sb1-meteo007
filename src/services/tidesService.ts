import axios from 'axios';

const BASE_URL = 'https://www.worldtides.info/api/v2';

export const getTidesData = async (lat: number, lon: number) => {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        lat,
        lon,
        key: process.env.WORLDTIDES_API_KEY
      }
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des marées:', error);
    throw new Error('Impossible de récupérer les données de marées');
  }
};