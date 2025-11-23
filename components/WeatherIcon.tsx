import React from 'react';
import type { WeatherCondition } from '../types';
import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning, Wind, CloudFog, CloudSun } from 'lucide-react';

interface WeatherIconProps {
    condition: WeatherCondition;
    className?: string;
}

const WeatherIcon: React.FC<WeatherIconProps> = ({ condition, className = 'w-24 h-24' }) => {
    switch (condition) {
        case 'Sunny':
            return <Sun className={`${className} text-yellow-300 animate-spin [animation-duration:10s]`} />;
        case 'Partly Cloudy':
            return <CloudSun className={`${className} text-slate-300 animate-float`} />;
        case 'Cloudy':
            return <Cloud className={`${className} text-slate-400 animate-float`} />;
        case 'Rain':
            return <CloudRain className={`${className} text-blue-300`} />;
        case 'Thunderstorm':
            return <CloudLightning className={`${className} text-yellow-400 animate-pulse`} />;
        case 'Snow':
            return <CloudSnow className={`${className} text-white`} />;
        case 'Windy':
            return <Wind className={`${className} text-cyan-200`} />;
        case 'Fog':
            return <CloudFog className={`${className} text-slate-500`} />;
        default:
            return <Sun className={`${className} text-yellow-300`} />;
    }
};

export default WeatherIcon;
