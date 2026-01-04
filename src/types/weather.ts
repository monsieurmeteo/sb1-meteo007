import axios from 'axios';

export interface WeatherData {
  elevation: number;
  current: {
    temperature: number;
    windspeed: number;
    weathercode: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    surface_pressure: number;
    relative_humidity_2m: number;
    cloud_cover: number;
    cloud_cover_low: number;
    cloud_cover_mid: number;
    cloud_cover_high: number;
    time: string;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation: number[];
    precipitation_probability: number[];
    windspeed_10m: number[];
    windgusts_10m: number[];
    weathercode: number[];
    apparent_temperature: number[];
    surface_pressure: number[];
    relative_humidity_2m: number[];
    dewpoint_2m: number[];
    cape: number[];
    freezing_level_height: number[];
    snow_depth: number[];
    cloud_cover: number[];
    cloud_cover_low: number[];
    cloud_cover_mid: number[];
    cloud_cover_high: number[];
    visibility: number[];
    windspeed_80m: number[];
    winddirection_10m: number[];
    soil_temperature_0cm: number[];
    soil_temperature_6cm: number[];
    soil_temperature_18cm: number[];
    soil_temperature_54cm: number[];
    soil_moisture_0_1cm: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    apparent_temperature_max: number[];
    apparent_temperature_min: number[];
    precipitation_sum: number[];
    precipitation_hours: number[];
    precipitation_probability_max: number[];
    windspeed_10m_max: number[];
    windgusts_10m_max: number[];
    winddirection_10m_dominant: number[];
    shortwave_radiation_sum: number[];
    snowfall_sum: number[];
    sunrise: string[];
    sunset: string[];
    daylight_duration: number[];
    sunshine_duration: number[];
  };
  current_weather_generation_time: string;
}

export interface City {
  name: string;
  latitude: number;
  longitude: number;
  postalCode: string;
}

export interface ITNCity {
  name: string;
  lat: number;
  lng: number;
  region: string;
}

export interface ITNCityData {
  name: string;
  tempMin: number;
  tempMax: number;
  tempMoy: number;
}

export interface ITNData {
  date: string;
  itn: number;
  normal: number;
  cities: ITNCityData[];
}

export const MAJOR_CITIES: City[] = [
  { name: 'RENNES', latitude: 48.1173, longitude: -1.6778, postalCode: '35000' },
  { name: 'ROUEN', latitude: 49.4431, longitude: 1.0993, postalCode: '76000' },
  { name: 'LILLE', latitude: 50.6292, longitude: 3.0573, postalCode: '59000' },
  { name: 'LA ROCHELLE', latitude: 46.1591, longitude: -1.1520, postalCode: '17000' },
  { name: 'BOURGES', latitude: 47.0817, longitude: 2.3986, postalCode: '18000' },
  { name: 'STRASBOURG', latitude: 48.5734, longitude: 7.7521, postalCode: '67000' },
  { name: 'BIARRITZ', latitude: 43.4832, longitude: -1.5586, postalCode: '64200' },
  { name: 'MONTPELLIER', latitude: 43.6108, longitude: 3.8767, postalCode: '34000' },
  { name: 'NICE', latitude: 43.7102, longitude: 7.2620, postalCode: '06000' },
  { name: 'AJACCIO', latitude: 41.9192, longitude: 8.7386, postalCode: '20000' }
];

// Nouvelles villes principales demandées
export const PRINCIPAL_CITIES: City[] = [
  { name: 'PARIS', latitude: 48.8566, longitude: 2.3522, postalCode: '75000' },
  { name: 'LILLE', latitude: 50.6292, longitude: 3.0573, postalCode: '59000' },
  { name: 'STRASBOURG', latitude: 48.5734, longitude: 7.7521, postalCode: '67000' },
  { name: 'LYON', latitude: 45.7640, longitude: 4.8357, postalCode: '69000' },
  { name: 'MARSEILLE', latitude: 43.2965, longitude: 5.3698, postalCode: '13000' },
  { name: 'NICE', latitude: 43.7102, longitude: 7.2620, postalCode: '06000' },
  { name: 'TOULOUSE', latitude: 43.6047, longitude: 1.4442, postalCode: '31000' },
  { name: 'BORDEAUX', latitude: 44.8378, longitude: -0.5792, postalCode: '33000' },
  { name: 'NANTES', latitude: 47.2184, longitude: -1.5536, postalCode: '44000' },
  { name: 'RENNES', latitude: 48.1173, longitude: -1.6778, postalCode: '35000' },
  { name: 'BREST', latitude: 48.3904, longitude: -4.4861, postalCode: '29200' },
  { name: 'LIMOGES', latitude: 45.8315, longitude: 1.2578, postalCode: '87000' },
  { name: 'CLERMONT-FERRAND', latitude: 45.7772, longitude: 3.0870, postalCode: '63000' },
  { name: 'DIJON', latitude: 47.3220, longitude: 5.0415, postalCode: '21000' },
  { name: 'REIMS', latitude: 49.2583, longitude: 4.0317, postalCode: '51100' },
  { name: 'METZ', latitude: 49.1193, longitude: 6.1757, postalCode: '57000' },
  { name: 'MONTPELLIER', latitude: 43.6108, longitude: 3.8767, postalCode: '34000' },
  { name: 'AJACCIO', latitude: 41.9192, longitude: 8.7386, postalCode: '20000' },
  { name: 'BASTIA', latitude: 42.7027, longitude: 9.4506, postalCode: '20200' },
  { name: 'BIARRITZ', latitude: 43.4832, longitude: -1.5586, postalCode: '64200' },
  { name: 'PERPIGNAN', latitude: 42.6886, longitude: 2.8948, postalCode: '66000' },
  { name: 'GRENOBLE', latitude: 45.1885, longitude: 5.7245, postalCode: '38000' },
  { name: 'SAINT-ÉTIENNE', latitude: 45.4397, longitude: 4.3872, postalCode: '42000' },
  { name: 'LE HAVRE', latitude: 49.4944, longitude: 0.1079, postalCode: '76600' },
  { name: 'CAEN', latitude: 49.1829, longitude: -0.3707, postalCode: '14000' },
  { name: 'AMIENS', latitude: 49.8941, longitude: 2.2958, postalCode: '80000' },
  { name: 'MULHOUSE', latitude: 47.7508, longitude: 7.3359, postalCode: '68100' },
  { name: 'PAU', latitude: 43.2951, longitude: -0.3708, postalCode: '64000' },
  { name: 'POITIERS', latitude: 46.5802, longitude: 0.3404, postalCode: '86000' },
  { name: 'TOURS', latitude: 47.3941, longitude: 0.6848, postalCode: '37000' },
  { name: 'ANGERS', latitude: 47.4784, longitude: -0.5632, postalCode: '49000' },
  { name: 'ORLÉANS', latitude: 47.9029, longitude: 1.9093, postalCode: '45000' },
  { name: 'TOULON', latitude: 43.1242, longitude: 5.9280, postalCode: '83000' },
  { name: 'BESANÇON', latitude: 47.2378, longitude: 6.0241, postalCode: '25000' },
  { name: 'ROUEN', latitude: 49.4431, longitude: 1.0993, postalCode: '76000' }
];

export const ITN_CITIES: ITNCity[] = [
  // Nord
  { name: 'Lille', lat: 50.6333, lng: 3.0667, region: 'Hauts-de-France' },
  { name: 'Beauvais', lat: 49.4547, lng: 2.1103, region: 'Hauts-de-France' },
  { name: 'Reims', lat: 49.2583, lng: 4.0317, region: 'Grand Est' },
  
  // Île-de-France
  { name: 'Paris', lat: 48.8566, lng: 2.3522, region: 'Île-de-France' },
  
  // Est
  { name: 'Strasbourg', lat: 48.5734, lng: 7.7521, region: 'Grand Est' },
  { name: 'Nancy', lat: 48.6921, lng: 6.1844, region: 'Grand Est' },
  { name: 'Dijon', lat: 47.3220, lng: 5.0415, region: 'Bourgogne-Franche-Comté' },
  
  // Ouest
  { name: 'Brest', lat: 48.3904, lng: -4.4861, region: 'Bretagne' },
  { name: 'Rennes', lat: 48.1173, lng: -1.6778, region: 'Bretagne' },
  { name: 'Nantes', lat: 47.2184, lng: -1.5536, region: 'Pays de la Loire' },
  { name: 'Tours', lat: 47.3941, lng: 0.6848, region: 'Centre-Val de Loire' },
  
  // Centre
  { name: 'Bourges', lat: 47.0817, lng: 2.3986, region: 'Centre-Val de Loire' },
  { name: 'Limoges', lat: 45.8315, lng: 1.2578, region: 'Nouvelle-Aquitaine' },
  { name: 'Clermont-Ferrand', lat: 45.7772, lng: 3.0870, region: 'Auvergne-Rhône-Alpes' },
  
  // Sud-Ouest
  { name: 'Bordeaux', lat: 44.8378, lng: -0.5792, region: 'Nouvelle-Aquitaine' },
  { name: 'Biarritz', lat: 43.4832, lng: -1.5586, region: 'Nouvelle-Aquitaine' },
  { name: 'Toulouse', lat: 43.6047, lng: 1.4442, region: 'Occitanie' },
  { name: 'Montpellier', lat: 43.6108, lng: 3.8767, region: 'Occitanie' },
  
  // Sud-Est
  { name: 'Lyon', lat: 45.7640, lng: 4.8357, region: 'Auvergne-Rhône-Alpes' },
  { name: 'Grenoble', lat: 45.1885, lng: 5.7245, region: 'Auvergne-Rhône-Alpes' },
  { name: 'Nice', lat: 43.7102, lng: 7.2620, region: 'Provence-Alpes-Côte d\'Azur' },
  { name: 'Marseille', lat: 43.2965, lng: 5.3698, region: 'Provence-Alpes-Côte d\'Azur' },
  { name: 'Toulon', lat: 43.1242, lng: 5.9280, region: 'Provence-Alpes-Côte d\'Azur' },
  
  // Corse
  { name: 'Ajaccio', lat: 41.9192, lng: 8.7386, region: 'Corse' },
  { name: 'Bastia', lat: 42.7027, lng: 9.4506, region: 'Corse' },
  
  // Stations complémentaires
  { name: 'Le Mans', lat: 48.0061, lng: 0.1996, region: 'Pays de la Loire' },
  { name: 'Poitiers', lat: 46.5802, lng: 0.3404, region: 'Nouvelle-Aquitaine' },
  { name: 'Perpignan', lat: 42.6886, lng: 2.8948, region: 'Occitanie' },
  { name: 'Metz', lat: 49.1193, lng: 6.1757, region: 'Grand Est' },
  { name: 'Rouen', lat: 49.4431, lng: 1.0993, region: 'Normandie' },
  { name: 'Caen', lat: 49.1829, lng: -0.3707, region: 'Normandie' }
];