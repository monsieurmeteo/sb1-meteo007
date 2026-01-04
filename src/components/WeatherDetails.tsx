import React from 'react';
import { WeatherData } from '../types/weather';
import { WeatherComfort } from './WeatherComfort';
import { WeatherProbabilities } from './WeatherProbabilities';
import WeatherMetrics from './WeatherMetrics';

interface WeatherDetailsProps {
  weatherData: WeatherData;
}

export const WeatherDetails: React.FC<WeatherDetailsProps> = ({ weatherData }) => {
  return (
    <div className="space-y-4">
      <WeatherComfort weatherData={weatherData} />
      <WeatherMetrics weatherData={weatherData} />
      <WeatherProbabilities weatherData={weatherData} />
    </div>
  );
};