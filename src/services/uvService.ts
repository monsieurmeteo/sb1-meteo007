import axios from 'axios';

const BASE_URL = 'https://api.openuv.io/api/v1/uv';

export const getUVData = async (lat: number, lng: number) => {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        lat,
        lng
      },
      headers: {
        'x-access-token': process.env.OPENUV_API_KEY
      }
    });
    return response.data.result;
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'indice UV:', error);
    throw new Error('Impossible de récupérer l\'indice UV');
  }
};