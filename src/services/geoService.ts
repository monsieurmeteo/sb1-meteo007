import axios from 'axios';

const BASE_URL = 'https://geo.api.gouv.fr';

export const searchCities = async (query: string) => {
  try {
    const response = await axios.get(`${BASE_URL}/communes`, {
      params: {
        nom: query,
        fields: 'nom,code,centre,codesPostaux',
        boost: 'population',
        limit: 10
      }
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la recherche des communes:', error);
    throw new Error('Impossible de rechercher les communes');
  }
};

export const getDepartements = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/departements`);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des départements:', error);
    throw new Error('Impossible de récupérer les départements');
  }
};

export const getRegions = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/regions`);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des régions:', error);
    throw new Error('Impossible de récupérer les régions');
  }
};