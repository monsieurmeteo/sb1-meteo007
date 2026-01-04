import axios from 'axios';
import { WeatherData } from '../types/weather';

const requestCache = new Map<string, { data: WeatherData; timestamp: number }>();
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes (increased from 5 minutes)

const api = axios.create({
  baseURL: 'https://api.open-meteo.com/v1/forecast',
  timeout: 10000, // Increased from 3000ms to 10000ms (10 seconds)
  headers: {
    'Accept': 'application/json',
    'Accept-Encoding': 'gzip'
  }
});

export const getWeatherData = async (latitude: number, longitude: number): Promise<WeatherData> => {
  const cacheKey = `${latitude},${longitude}`;
  
  const cached = requestCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  try {
    const response = await api.get('', {
      params: {
        latitude,
        longitude,
        current: [
          'temperature',
          'windspeed',
          'weathercode',
          'apparent_temperature',
          'is_day',
          'precipitation'
        ].join(','),
        hourly: [
          'temperature_2m',
          'precipitation',
          'precipitation_probability',
          'windspeed_10m',
          'windgusts_10m',
          'weathercode',
          'apparent_temperature',
          'cape'
        ].join(','),
        daily: [
          'temperature_2m_max',
          'temperature_2m_min',
          'apparent_temperature_max',
          'apparent_temperature_min',
          'precipitation_sum',
          'precipitation_hours',
          'precipitation_probability_max',
          'windspeed_10m_max',
          'windgusts_10m_max',
          'winddirection_10m_dominant',
          'shortwave_radiation_sum',
          'snowfall_sum',
          'sunrise',
          'sunset',
          'daylight_duration',
          'sunshine_duration'
        ].join(','),
        timezone: 'Europe/Paris',
        forecast_days: 15,
        elevation_model: 'gtopo30'
      }
    });

    if (!response.data) {
      throw new Error('Données météorologiques non disponibles');
    }

    const weatherData: WeatherData = {
      elevation: response.data.elevation ?? 0,
      current: {
        temperature: response.data.current.temperature ?? 0,
        windspeed: response.data.current.windspeed ?? 0,
        weathercode: response.data.current.weathercode ?? 0,
        apparent_temperature: response.data.current.apparent_temperature ?? 0,
        is_day: response.data.current.is_day ?? 1,
        precipitation: response.data.current.precipitation ?? 0,
        surface_pressure: 1013.25,
        relative_humidity_2m: 50,
        cloud_cover: 0,
        cloud_cover_low: 0,
        cloud_cover_mid: 0,
        cloud_cover_high: 0,
        time: response.data.current.time ?? new Date().toISOString()
      },
      hourly: {
        time: response.data.hourly.time ?? [],
        temperature_2m: response.data.hourly.temperature_2m ?? [],
        precipitation: response.data.hourly.precipitation ?? [],
        precipitation_probability: response.data.hourly.precipitation_probability ?? [],
        windspeed_10m: response.data.hourly.windspeed_10m ?? [],
        windgusts_10m: response.data.hourly.windgusts_10m ?? [],
        weathercode: response.data.hourly.weathercode ?? [],
        apparent_temperature: response.data.hourly.apparent_temperature ?? [],
        cape: response.data.hourly.cape ?? [],
        surface_pressure: Array(360).fill(1013.25),
        relative_humidity_2m: Array(360).fill(50),
        dewpoint_2m: Array(360).fill(0),
        freezing_level_height: Array(360).fill(0),
        snow_depth: Array(360).fill(0),
        cloud_cover: Array(360).fill(0),
        cloud_cover_low: Array(360).fill(0),
        cloud_cover_mid: Array(360).fill(0),
        cloud_cover_high: Array(360).fill(0),
        visibility: Array(360).fill(10000),
        windspeed_80m: Array(360).fill(0),
        winddirection_10m: Array(360).fill(0),
        soil_temperature_0cm: Array(360).fill(0),
        soil_temperature_6cm: Array(360).fill(0),
        soil_temperature_18cm: Array(360).fill(0),
        soil_temperature_54cm: Array(360).fill(0),
        soil_moisture_0_1cm: Array(360).fill(0),
        is_day: Array(360).fill(1)
      },
      daily: {
        time: response.data.daily.time ?? [],
        temperature_2m_max: response.data.daily.temperature_2m_max ?? [],
        temperature_2m_min: response.data.daily.temperature_2m_min ?? [],
        apparent_temperature_max: response.data.daily.apparent_temperature_max ?? [],
        apparent_temperature_min: response.data.daily.apparent_temperature_min ?? [],
        precipitation_sum: response.data.daily.precipitation_sum ?? [],
        precipitation_hours: response.data.daily.precipitation_hours ?? [],
        precipitation_probability_max: response.data.daily.precipitation_probability_max ?? [],
        windspeed_10m_max: response.data.daily.windspeed_10m_max ?? [],
        windgusts_10m_max: response.data.daily.windgusts_10m_max ?? [],
        winddirection_10m_dominant: response.data.daily.winddirection_10m_dominant ?? [],
        shortwave_radiation_sum: response.data.daily.shortwave_radiation_sum ?? [],
        snowfall_sum: response.data.daily.snowfall_sum ?? [],
        sunrise: response.data.daily.sunrise ?? [],
        sunset: response.data.daily.sunset ?? [],
        daylight_duration: response.data.daily.daylight_duration ?? [],
        sunshine_duration: response.data.daily.sunshine_duration ?? []
      },
      current_weather_generation_time: response.data.current.time ?? new Date().toISOString()
    };

    requestCache.set(cacheKey, {
      data: weatherData,
      timestamp: Date.now()
    });

    return weatherData;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 429) {
        throw new Error('Trop de requêtes, veuillez réessayer dans quelques instants');
      }
      throw new Error(`Erreur lors de la récupération des données : ${error.message}`);
    }
    throw error;
  }
};