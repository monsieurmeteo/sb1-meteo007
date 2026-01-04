import axios from 'axios';
import { MultiModelData, WeatherModel } from '../types/weather';

export const getMultiModelData = async (latitude: number, longitude: number): Promise<MultiModelData> => {
  try {
    // Liste complète des modèles disponibles
    const models: WeatherModel[] = [
      'icon_eu',              // Modèle allemand ICON
      'meteofrance_arpege',   // Modèle français ARPEGE
      'gfs_global',           // Modèle américain GFS
      'meteofrance_arome',    // Modèle français AROME
      'ecmwf_ifs'            // Modèle européen IFS
    ];
    
    console.log('Récupération des données pour les modèles:', models);
    
    // Récupérer les données des modèles en parallèle
    const modelResponses = await Promise.all(
      models.map(async model => {
        try {
          // Utiliser des URLs différentes selon le modèle
          let baseUrl = 'https://api.open-meteo.com/v1/forecast';
          let params: any = {
            latitude,
            longitude,
            hourly: [
              'temperature_2m',
              'precipitation',
              'windgusts_10m'
            ].join(','),
            timezone: 'Europe/Paris',
            forecast_days: 15
          };

          switch (model) {
            case 'meteofrance_arpege':
            case 'meteofrance_arome':
              baseUrl = 'https://api.open-meteo.com/v1/meteofrance';
              params.model = model === 'meteofrance_arpege' ? 'arpege' : 'arome';
              break;
            case 'icon_eu':
              baseUrl = 'https://api.open-meteo.com/v1/dwd-icon';
              break;
            case 'gfs_global':
              baseUrl = 'https://api.open-meteo.com/v1/gfs';
              break;
            case 'ecmwf_ifs':
              baseUrl = 'https://api.open-meteo.com/v1/ecmwf';
              break;
          }

          const response = await axios.get(baseUrl, { params });
          console.log(`Données reçues pour le modèle ${model} depuis ${baseUrl}`);
          return { model, data: response.data, error: null };
        } catch (error) {
          console.warn(`Erreur pour le modèle ${model}:`, error);
          return { model, data: null, error };
        }
      })
    );

    // Filtrer les modèles valides
    const validModels = modelResponses.filter(response => response.data !== null);
    console.log(`${validModels.length} modèles valides sur ${models.length}`);

    if (validModels.length === 0) {
      throw new Error('Aucun modèle météorologique disponible');
    }

    // Initialiser le résultat
    const result: MultiModelData = {
      temperature: [],
      precipitation: [],
      wind: []
    };

    // Utiliser les données des modèles disponibles
    if (validModels.length > 0) {
      const hours = validModels[0].data.hourly.time;

      for (let i = 0; i < hours.length; i++) {
        const time = hours[i];
        const hourData = {
          temperature: { values: [], models: {} as Record<string, number> },
          precipitation: { values: [], models: {} as Record<string, number> },
          wind: { values: [], models: {} as Record<string, number> }
        };

        validModels.forEach(({ model, data }) => {
          const hourlyData = data.hourly;
          
          // Température
          const temp = hourlyData.temperature_2m[i];
          if (temp !== undefined && !isNaN(temp) && temp !== null) {
            hourData.temperature.values.push(temp);
            hourData.temperature.models[model] = temp;
          }
          
          // Précipitations
          const precip = hourlyData.precipitation[i];
          if (precip !== undefined && !isNaN(precip) && precip !== null) {
            hourData.precipitation.values.push(precip);
            hourData.precipitation.models[model] = precip;
          }
          
          // Vent
          const wind = hourlyData.windgusts_10m[i];
          if (wind !== undefined && !isNaN(wind) && wind !== null) {
            hourData.wind.values.push(wind);
            hourData.wind.models[model] = wind;
          }
        });

        // Ajouter les entrées si au moins un modèle a des données valides
        if (hourData.temperature.values.length > 0) {
          result.temperature.push({
            time,
            ...hourData.temperature.models,
            retained_min: Math.min(...hourData.temperature.values),
            retained_max: Math.max(...hourData.temperature.values)
          });
        }

        if (hourData.precipitation.values.length > 0) {
          result.precipitation.push({
            time,
            ...hourData.precipitation.models,
            retained_min: Math.min(...hourData.precipitation.values),
            retained_max: Math.max(...hourData.precipitation.values)
          });
        }

        if (hourData.wind.values.length > 0) {
          result.wind.push({
            time,
            ...hourData.wind.models,
            retained_min: Math.min(...hourData.wind.values),
            retained_max: Math.max(...hourData.wind.values)
          });
        }
      }
    }

    // Trier les données par date
    ['temperature', 'precipitation', 'wind'].forEach((param) => {
      result[param as keyof MultiModelData] = (result[param as keyof MultiModelData] as any[]).sort((a, b) => 
        new Date(a.time).getTime() - new Date(b.time).getTime()
      );
    });

    return result;
  } catch (error) {
    console.error('Erreur lors de la récupération des données multimodèles:', error);
    throw new Error('Impossible de récupérer les données météorologiques');
  }
};