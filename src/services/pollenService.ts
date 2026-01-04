import axios from 'axios';

const BASE_URL = 'https://api.ambeedata.com/latest/pollen';

export const getPollenData = async (lat: number, lng: number) => {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        lat,
        lng
      },
      headers: {
        'x-api-key': process.env.AMBEE_API_KEY
      }
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des données de pollen:', error);
    throw new Error('Impossible de récupérer les données de pollen');
  }
};