import React from 'react';
import type { WeatherData, Forecast } from '../types';
import WeatherIcon from './WeatherIcon';
import { Droplets, Wind, Info } from 'lucide-react';

interface LocationDetailsProps {
    location: WeatherData;
}

const ForecastItem: React.FC<{ forecast: Forecast }> = ({ forecast }) => (
    <div className="flex flex-col items-center bg-white/5 p-2 rounded-lg flex-1 min-w-[60px]">
        <h4 className="font-semibold text-sm">{forecast.day.substring(0, 3)}</h4>
        <WeatherIcon condition={forecast.condition} className="w-10 h-10 my-1" />
        <p className="text-lg font-light">{Math.round(forecast.temperature)}°</p>
    </div>
);


const LocationDetails: React.FC<LocationDetailsProps> = ({ location }) => {
    const { current, forecast, advice } = location;

    // Use a key to force re-render on location change for the animation
    return (
        <div key={location.id} className="p-4 bg-black/20 rounded-2xl flex flex-col gap-4 animate-slideInRight border border-white/10">
            <div className="text-center">
                <h2 className="text-3xl font-bold truncate">{current.location}</h2>
                <p className="text-lg text-white/80">{current.condition}</p>
            </div>

            <div className="flex items-center justify-around my-2">
                <div className="text-7xl font-thin flex items-start">
                    {Math.round(current.temperature)}<span className="text-3xl mt-2">°C</span>
                </div>
                <WeatherIcon condition={current.condition} className="w-24 h-24" />
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-white/5 p-3 rounded-lg flex items-center gap-2">
                    <Droplets className="w-5 h-5 text-cyan-300 flex-shrink-0" />
                    <div>
                        <p className="text-white/70">Humidity</p>
                        <p className="font-bold text-lg">{current.humidity}%</p>
                    </div>
                </div>
                <div className="bg-white/5 p-3 rounded-lg flex items-center gap-2">
                    <Wind className="w-5 h-5 text-slate-300 flex-shrink-0" />
                    <div>
                        <p className="text-white/70">Wind</p>
                        <p className="font-bold text-lg">{current.windSpeed} km/h</p>
                    </div>
                </div>
            </div>

            <div className="bg-white/5 p-3 rounded-lg flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-300 mt-1 flex-shrink-0" />
                <p className="italic text-white/90 text-sm">{advice}</p>
            </div>
            
            <div>
                <h3 className="text-lg font-semibold mb-2 px-1">Forecast</h3>
                <div className="flex gap-2 justify-between">
                    {forecast.map((day, index) => (
                        <ForecastItem key={index} forecast={day} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default LocationDetails;
