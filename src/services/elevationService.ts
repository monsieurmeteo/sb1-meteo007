import axios from 'axios';

const BASE_URL = 'https://api.open-elevation.com/api/v1/lookup';

export const getElevation = async (lat: number, lng: number) => {
  try {
    const response = await axios.post(BASE_URL, {
      locations: [
        {
          latitude: lat,
          longitude: lng
        }
      ]
    });
    return response.data.results[0].elevation;
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'altitude:', error);
    throw new Error('Impossible de récupérer l\'altitude');
  }
};