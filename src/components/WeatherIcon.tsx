import React from 'react';
import { Cloud, Sun, CloudRain, CloudSnow, CloudFog, Wind } from 'lucide-react';

interface WeatherIconProps {
  icon: string;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  icon,
  className = '',
  size = 48
}) => {
  const getIcon = () => {
    switch (icon) {
      case 'CLEAR_DAY':
        return <Sun className={`animate-sun text-yellow-400 ${className}`} size={size} />;
      case 'PARTLY_CLOUDY_DAY':
        return (
          <div className="relative">
            <Sun className="animate-sun-behind-cloud text-yellow-400 absolute -left-2 -top-2" size={size * 0.8} />
            <Cloud className="animate-cloud text-gray-400" size={size} />
          </div>
        );
      case 'CLOUDY':
        return <Cloud className={`animate-cloud text-gray-400 ${className}`} size={size} />;
      case 'FOG':
        return <CloudFog className={`animate-fog text-gray-400 ${className}`} size={size} />;
      case 'RAIN':
        return <CloudRain className={`animate-rain text-blue-400 ${className}`} size={size} />;
      case 'SNOW':
        return <CloudSnow className={`animate-snow text-blue-200 ${className}`} size={size} />;
      case 'SLEET':
        return <CloudRain className={`animate-heavy-rain text-blue-500 ${className}`} size={size} />;
      case 'WIND':
        return <Wind className={`animate-thunder text-purple-400 ${className}`} size={size} />;
      default:
        return <Cloud className={`animate-cloud text-gray-400 ${className}`} size={size} />;
    }
  };

  return (
    <div className="flex justify-center items-center h-16">
      {getIcon()}
    </div>
  );
};