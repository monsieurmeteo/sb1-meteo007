import { WeatherData, City, MAJOR_CITIES } from '../types/weather';
import { getWeatherData } from '../services/weatherService';
import axios from 'axios';

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const formatTime = (date: string) => {
  return new Date(date).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

const cleanValue = (value: any): string => {
  if (value === undefined || value === null) return '';
  if (typeof value === 'number') {
    return value.toFixed(2).replace('.', ',');
  }
  return String(value).replace(/;/g, ',');
};

const downloadCSV = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const exportWeatherData = async (weatherData: WeatherData, cityName: string) => {
  try {
    // Créer les données pour l'export
    const dailyData = weatherData.daily.time.map((date, i) => ({
      'Date': formatDate(date),
      'Température maximale (°C)': weatherData.daily.temperature_2m_max[i],
      'Température minimale (°C)': weatherData.daily.temperature_2m_min[i],
      'Température ressentie max (°C)': weatherData.daily.apparent_temperature_max[i],
      'Température ressentie min (°C)': weatherData.daily.apparent_temperature_min[i],
      'Précipitations (mm)': weatherData.daily.precipitation_sum[i],
      'Heures de précipitations': weatherData.daily.precipitation_hours[i],
      'Probabilité de précipitations (%)': weatherData.daily.precipitation_probability_max[i],
      'Vitesse du vent (km/h)': weatherData.daily.windspeed_10m_max[i],
      'Rafales (km/h)': weatherData.daily.windgusts_10m_max[i],
      'Direction du vent (°)': weatherData.daily.winddirection_10m_dominant[i],
      'Rayonnement solaire (MJ/m²)': weatherData.daily.shortwave_radiation_sum[i],
      'Neige (cm)': weatherData.daily.snowfall_sum[i]
    }));

    // Créer les données horaires
    const hourlyData = weatherData.hourly.time.map((time, i) => ({
      'Date et heure': `${formatDate(time)} ${formatTime(time)}`,
      'Température (°C)': weatherData.hourly.temperature_2m[i],
      'Température ressentie (°C)': weatherData.hourly.apparent_temperature[i],
      'Précipitations (mm)': weatherData.hourly.precipitation[i],
      'Probabilité de précipitations (%)': weatherData.hourly.precipitation_probability[i],
      'Vitesse du vent (km/h)': weatherData.hourly.windspeed_10m[i],
      'Rafales (km/h)': weatherData.hourly.windgusts_10m[i],
      'Code météo': weatherData.hourly.weathercode[i],
      'Pression (hPa)': weatherData.hourly.surface_pressure[i],
      'Humidité relative (%)': weatherData.hourly.relative_humidity_2m[i],
      'Point de rosée (°C)': weatherData.hourly.dewpoint_2m[i],
      'CAPE (J/kg)': weatherData.hourly.cape[i],
      'Altitude du gel (m)': weatherData.hourly.freezing_level_height[i],
      'Épaisseur de neige (cm)': weatherData.hourly.snow_depth[i],
      'Couverture nuageuse totale (%)': weatherData.hourly.cloud_cover[i],
      'Couverture nuageuse basse (%)': weatherData.hourly.cloud_cover_low[i],
      'Couverture nuageuse moyenne (%)': weatherData.hourly.cloud_cover_mid[i],
      'Couverture nuageuse haute (%)': weatherData.hourly.cloud_cover_high[i],
      'Visibilité (m)': weatherData.hourly.visibility[i],
      'Vent à 80m (km/h)': weatherData.hourly.windspeed_80m[i],
      'Direction du vent (°)': weatherData.hourly.winddirection_10m[i],
      'Température du sol à 0cm (°C)': weatherData.hourly.soil_temperature_0cm[i],
      'Température du sol à 6cm (°C)': weatherData.hourly.soil_temperature_6cm[i],
      'Température du sol à 18cm (°C)': weatherData.hourly.soil_temperature_18cm[i],
      'Température du sol à 54cm (°C)': weatherData.hourly.soil_temperature_54cm[i],
      'Humidité du sol 0-1cm (m³/m³)': weatherData.hourly.soil_moisture_0_1cm[i]
    }));

    // Ajouter un en-tête explicatif
    const header = [
      'Données météorologiques pour ' + cityName,
      'Exporté le ' + new Date().toLocaleString('fr-FR'),
      ''
    ].join('\n');

    // Convertir en CSV avec BOM pour Excel
    const BOM = '\uFEFF';
    const dailyCSV = BOM + header + [
      Object.keys(dailyData[0]).join(';'),
      ...dailyData.map(row => Object.values(row).map(cleanValue).join(';'))
    ].join('\n');

    const hourlyCSV = BOM + header + [
      Object.keys(hourlyData[0]).join(';'),
      ...hourlyData.map(row => Object.values(row).map(cleanValue).join(';'))
    ].join('\n');

    // Télécharger les fichiers
    downloadCSV(dailyCSV, `meteo_${cityName}_quotidien.csv`);
    downloadCSV(hourlyCSV, `meteo_${cityName}_horaire.csv`);
  } catch (error) {
    console.error('Erreur lors de l\'export des données:', error);
    throw new Error('Impossible d\'exporter les données météorologiques');
  }
};

export const exportAllCitiesWeather = async () => {
  try {
    // Récupérer la liste des communes de France
    const response = await axios.get('https://geo.api.gouv.fr/communes', {
      params: {
        fields: 'nom,code,centre,codesPostaux',
        format: 'json',
      }
    });

    // Transformer les données en format City[]
    const cities: City[] = response.data.flatMap((city: any) => 
      city.codesPostaux.map((postalCode: string) => ({
        name: city.nom.toUpperCase(),
        latitude: city.centre.coordinates[1],
        longitude: city.centre.coordinates[0],
        postalCode
      }))
    );

    // Créer un fichier unique pour toutes les villes
    const allCitiesData: any[] = [];

    // Traiter les villes par lots de 10 pour éviter de surcharger l'API
    const batchSize = 10;
    for (let i = 0; i < cities.length; i += batchSize) {
      const batch = cities.slice(i, i + batchSize);
      const batchPromises = batch.map(async city => {
        try {
          const weatherData = await getWeatherData(city.latitude, city.longitude);
          return {
            city,
            dailyData: weatherData.daily.time.map((date, j) => ({
              'Ville': city.name,
              'Code postal': city.postalCode,
              'Date': formatDate(date),
              'Température maximale (°C)': weatherData.daily.temperature_2m_max[j],
              'Température minimale (°C)': weatherData.daily.temperature_2m_min[j],
              'Précipitations (mm)': weatherData.daily.precipitation_sum[j],
              'Probabilité de précipitations (%)': weatherData.daily.precipitation_probability_max[j],
              'Rafales (km/h)': weatherData.daily.windgusts_10m_max[j],
              'Neige (cm)': weatherData.daily.snowfall_sum[j]
            }))
          };
        } catch (error) {
          console.error(`Erreur pour ${city.name} (${city.postalCode}):`, error);
          return null;
        }
      });

      const batchResults = await Promise.all(batchPromises);
      batchResults
        .filter(result => result !== null)
        .forEach(result => {
          if (result) {
            allCitiesData.push(...result.dailyData);
          }
        });
    }

    // Créer le CSV avec toutes les données
    const BOM = '\uFEFF';
    const headers = Object.keys(allCitiesData[0]);
    const csv = BOM + [
      headers.join(';'),
      ...allCitiesData.map(row => 
        headers.map(header => cleanValue(row[header])).join(';')
      )
    ].join('\n');

    // Télécharger le fichier
    downloadCSV(csv, `meteo_toutes_communes_france.csv`);

  } catch (error) {
    console.error('Erreur lors de l\'export de toutes les communes:', error);
    throw new Error('Impossible d\'exporter les données pour toutes les communes');
  }
};

export const exportMajorCitiesWeather = async () => {
  try {
    console.log('Récupération des données pour les villes principales...');
    
    // Récupérer les données météo pour toutes les villes principales
    const citiesData = await Promise.all(
      MAJOR_CITIES.map(async city => {
        try {
          const weatherData = await getWeatherData(city.latitude, city.longitude);
          return {
            city,
            data: weatherData
          };
        } catch (error) {
          console.error(`Erreur pour ${city.name}:`, error);
          return null;
        }
      })
    );

    // Filtrer les résultats valides
    const validData = citiesData.filter((result): result is { 
      city: City; 
      data: WeatherData; 
    } => result !== null);

    if (validData.length === 0) {
      throw new Error('Aucune donnée disponible pour les villes principales');
    }

    // Préparer les données pour l'export
    const exportData = validData.flatMap(({ city, data }) =>
      data.daily.time.map((date, index) => ({
        'Ville': city.name,
        'Code postal': city.postalCode,
        'Date': formatDate(date),
        'Température maximale (°C)': data.daily.temperature_2m_max[index],
        'Température minimale (°C)': data.daily.temperature_2m_min[index],
        'Précipitations (mm)': data.daily.precipitation_sum[index],
        'Probabilité de précipitations (%)': data.daily.precipitation_probability_max[index],
        'Rafales (km/h)': data.daily.windgusts_10m_max[index]
      }))
    );

    // Créer le CSV
    const BOM = '\uFEFF';
    const headers = Object.keys(exportData[0]);
    const csv = BOM + [
      'Températures maximales sur 15 jours - Villes principales',
      'Exporté le ' + new Date().toLocaleString('fr-FR'),
      '',
      headers.join(';'),
      ...exportData.map(row => 
        headers.map(header => cleanValue(row[header])).join(';')
      )
    ].join('\n');

    // Télécharger le fichier
    downloadCSV(csv, `temperatures_villes_principales.csv`);

    console.log('Export terminé avec succès');
  } catch (error) {
    console.error('Erreur lors de l\'export des villes principales:', error);
    throw new Error('Impossible d\'exporter les données des villes principales');
  }
};