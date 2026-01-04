import axios from 'axios';
import { City } from '../types/weather';

const BASE_URL = 'https://geo.api.gouv.fr/communes';

export const searchCities = async (query: string): Promise<City[]> => {
  try {
    // Si le query est un code postal (5 chiffres)
    const isPostalCode = /^\d{5}$/.test(query);
    
    const params = isPostalCode
      ? { codePostal: query }
      : { nom: query, boost: 'population' };

    const response = await axios.get(BASE_URL, {
      params: {
        ...params,
        fields: 'nom,code,centre,codesPostaux',
        limit: 10,
        format: 'json',
      },
    });

    // Transformer les données pour gérer les villes avec plusieurs codes postaux
    const cities: City[] = [];
    response.data.forEach((city: any) => {
      // Pour chaque code postal de la ville, créer une entrée
      city.codesPostaux.forEach((postalCode: string) => {
        cities.push({
          name: city.nom.toUpperCase(),
          latitude: city.centre.coordinates[1],
          longitude: city.centre.coordinates[0],
          postalCode: postalCode,
        });
      });
    });

    // Si la recherche était par code postal, filtrer pour n'avoir que ce code
    if (isPostalCode) {
      return cities.filter(city => city.postalCode === query);
    }

    return cities;
  } catch (error) {
    console.error('Erreur lors de la recherche des villes:', error);
    throw new Error('Impossible de récupérer la liste des villes');
  }
};