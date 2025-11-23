import React from 'react';
import type { WeatherData } from '../types';
import SearchBar from './SearchBar';
import LocationDetails from './LocationDetails';
import WeatherIcon from './WeatherIcon';
import { MapPin, X } from 'lucide-react';

interface DashboardProps {
    locations: WeatherData[];
    selectedLocation: WeatherData | null;
    onSearch: (location: string) => void;
    onSelect: (location: WeatherData) => void;
    onRemove: (locationId: string) => void;
    loading: boolean;
}

const DashboardItem: React.FC<{ 
    location: WeatherData, 
    isSelected: boolean,
    onSelect: () => void,
    onRemove: (e: React.MouseEvent) => void
}> = ({ location, isSelected, onSelect, onRemove }) => (
    <div 
        onClick={onSelect}
        className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors duration-200 ${isSelected ? 'bg-blue-500/30' : 'bg-white/5 hover:bg-white/10'}`}
    >
        <div className="flex items-center gap-3 overflow-hidden">
            <WeatherIcon condition={location.current.condition} className="w-8 h-8 flex-shrink-0"/>
            <div className="overflow-hidden">
                <p className="font-bold truncate">{location.current.location.split(',')[0]}</p>
                <p className="text-sm text-white/70">{location.current.condition}</p>
            </div>
        </div>
        <div className="flex items-center gap-3">
            <p className="text-xl font-semibold">{Math.round(location.current.temperature)}°</p>
            <button 
              onClick={onRemove} 
              className="p-1 rounded-full hover:bg-red-500/50 text-white/60 hover:text-white transition-colors"
              aria-label="Remove location"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    </div>
);

const Dashboard: React.FC<DashboardProps> = ({ locations, selectedLocation, onSearch, onSelect, onRemove, loading }) => {
    return (
        <aside className="w-full md:w-96 lg:w-[420px] h-full bg-slate-900/50 backdrop-blur-lg border-l border-white/10 p-4 flex flex-col gap-4 overflow-y-auto">
            <header>
                <h1 className="text-3xl font-bold text-center text-shadow-lg">Gemini Weather Globe</h1>
                <SearchBar onSearch={onSearch} loading={loading} />
            </header>

            <div className="flex-grow flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <h2 className="text-xl font-semibold my-2 px-2">My Locations</h2>
                    {locations.length > 0 ? locations.map(loc => (
                        <DashboardItem 
                            key={loc.id} 
                            location={loc}
                            isSelected={selectedLocation?.id === loc.id}
                            onSelect={() => onSelect(loc)}
                            onRemove={(e) => {
                                e.stopPropagation();
                                onRemove(loc.id);
                            }}
                        />
                    )) : (
                        <div className="text-center py-8 px-4 bg-white/5 rounded-lg">
                            <MapPin className="w-12 h-12 mx-auto text-white/30 mb-2"/>
                            <p className="text-white/60">Search for a city to add it to your dashboard.</p>
                        </div>
                    )}
                </div>

                {selectedLocation && <LocationDetails location={selectedLocation} />}
            </div>
             <footer className="w-full text-center text-white/50 text-xs mt-auto pt-4">
                <p>Powered by Google Gemini. Weather data is illustrative.</p>
            </footer>
        </aside>
    );
};

export default Dashboard;