import React from 'react';
import ReactAnimatedWeather from 'react-animated-weather';

interface AnimatedWeatherIconProps {
  icon: string;
  color?: string;
  size?: number;
  animate?: boolean;
}

export const AnimatedWeatherIcon: React.FC<AnimatedWeatherIconProps> = ({
  icon,
  color = '#60A5FA',
  size = 64,
  animate = true
}) => {
  return (
    <ReactAnimatedWeather
      icon={icon}
      color={color}
      size={size}
      animate={animate}
    />
  );
};