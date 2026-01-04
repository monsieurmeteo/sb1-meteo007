import axios from 'axios';
import { ITNData, ITN_CITIES, ITNCityData } from '../types/weather';
import { getNormalForDate } from '../utils/itnNormals';

const BASE_URL = 'https://api.open-meteo.com/v1/forecast';

export const getITNData = async (): Promise<ITNData[]> => {
  try {
    console.log(`Calcul de l'ITN avec ${ITN_CITIES.length} stations`);

    // Créer un tableau de promesses avec des timeouts individuels
    const promises = ITN_CITIES.map(city => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

      return axios.get(BASE_URL, {
        params: {
          latitude: city.lat,
          longitude: city.lng,
          daily: ['temperature_2m_max', 'temperature_2m_min'].join(','),
          timezone: 'Europe/Paris',
          forecast_days: 15
        },
        signal: controller.signal
      })
      .then(response => {
        clearTimeout(timeout);
        return { city, data: response.data, error: null };
      })
      .catch(error => {
        clearTimeout(timeout);
        console.warn(`Erreur pour ${city.name}:`, error);
        return { city, data: null, error: error.message };
      });
    });

    // Exécuter toutes les requêtes en parallèle
    const results = await Promise.allSettled(promises);

    // Filtrer et logger les résultats
    const validCities = results
      .filter((result): result is PromiseFulfilledResult<{
        city: typeof ITN_CITIES[0];
        data: any;
        error: null;
      }> => result.status === 'fulfilled' && result.value.data !== null)
      .map(result => result.value);

    const failedCities = results
      .filter(result => result.status === 'rejected' || (result.status === 'fulfilled' && result.value.data === null))
      .map(result => {
        if (result.status === 'rejected') {
          return { name: 'Unknown', error: result.reason };
        }
        return { name: (result as any).value.city.name, error: (result as any).value.error };
      });

    console.log(`Stations disponibles: ${validCities.length}/${ITN_CITIES.length}`);
    if (failedCities.length > 0) {
      console.warn('Stations en erreur:', failedCities);
    }

    // Vérifier si nous avons assez de données valides (au moins 80% des stations)
    const requiredStations = Math.ceil(ITN_CITIES.length * 0.8);
    
    if (validCities.length < requiredStations) {
      throw new Error(
        `Données insuffisantes pour calculer l'ITN. ` +
        `${validCities.length}/${requiredStations} stations disponibles.`
      );
    }

    // Organiser les données par jour
    const itnData: ITNData[] = [];

    // Pour chaque jour
    for (let day = 0; day < 15; day++) {
      const date = validCities[0].data.daily.time[day];
      const currentDate = new Date(date);
      const normal = getNormalForDate(currentDate);
      
      // Pour chaque station, calculer la température moyenne du jour
      const cityData: ITNCityData[] = validCities
        .filter(({ data }) => 
          data?.daily?.temperature_2m_max?.[day] !== undefined && 
          data?.daily?.temperature_2m_min?.[day] !== undefined
        )
        .map(({ city, data }) => {
          const tempMin = data.daily.temperature_2m_min[day];
          const tempMax = data.daily.temperature_2m_max[day];
          const tempMoy = (tempMin + tempMax) / 2;
          return {
            name: city.name,
            tempMin,
            tempMax,
            tempMoy
          };
        });

      // Vérifier qu'on a assez de données pour ce jour
      if (cityData.length < requiredStations) {
        console.warn(
          `Données insuffisantes pour le ${new Date(date).toLocaleDateString('fr-FR')}. ` +
          `${cityData.length}/${requiredStations} stations disponibles.`
        );
        continue;
      }

      // Calculer l'ITN comme la moyenne des températures moyennes
      const itn = Math.round(
        cityData.reduce((sum, city) => sum + city.tempMoy, 0) / cityData.length * 10
      ) / 10;

      if (isNaN(itn) || !isFinite(itn)) {
        console.warn(`Erreur de calcul de l'ITN pour le ${new Date(date).toLocaleDateString('fr-FR')}`);
        continue;
      }

      itnData.push({ date, itn, normal, cities: cityData });
    }

    // Vérifier qu'on a au moins quelques jours de données
    if (itnData.length === 0) {
      throw new Error('Aucune donnée ITN disponible');
    }

    // Logger les statistiques finales
    console.log(`ITN calculé avec succès pour ${itnData.length} jours`);
    console.log(`Nombre moyen de stations par jour: ${
      Math.round(
        itnData.reduce((sum, day) => sum + day.cities.length, 0) / itnData.length
      )
    }`);

    return itnData;
  } catch (error) {
    throw new Error(
      error instanceof Error 
        ? `Impossible de calculer l'ITN : ${error.message}`
        : "Impossible de calculer l'ITN"
    );
  }
};