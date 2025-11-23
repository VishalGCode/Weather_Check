import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { WeatherData } from './types';
import { fetchWeatherData } from './services/geminiServices';
// Fix for error 1: Import GlobeMethods to correctly type the ref
import GlobeView, { GlobeMethods } from './components/AnimatedBackground'; // Now GlobeView
import Dashboard from './components/WeatherCard'; // Now Dashboard
import { Loader, AlertTriangle } from 'lucide-react';

const App: React.FC = () => {
    const [locations, setLocations] = useState<WeatherData[]>([]);
    const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    // Fix for error 1: Type the ref correctly
    const globeRef = useRef<GlobeMethods | null>(null);

    const handleAddLocation = useCallback(async (loc: string) => {
        console.log("Adding location:", loc);
        setLoading(true);
        setError(null);
        try {
            const rawData = await fetchWeatherData(loc);
            console.log("Received weather data:", rawData);
            const newLocation: WeatherData = {
                ...rawData,
                id: `${rawData.current.latitude}-${rawData.current.longitude}`,
            };

            setLocations(prevLocations => {
                if (prevLocations.some(l => l.id === newLocation.id)) {
                    console.log("Location already exists:", newLocation.id);
                    return prevLocations; // Location exists, do not add
                }
                const updatedLocations = [...prevLocations, newLocation];
                console.log("Updated locations:", updatedLocations);
                return updatedLocations;
            });
            setSelectedLocationId(newLocation.id); // Always select, even if it exists
            console.log("Selected location id set to:", newLocation.id);

        } catch (err) {
            setError('Failed to fetch weather data. The model may be busy or the location is invalid. Please try again.');
            console.error("Error in handleAddLocation:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleSelectLocation = useCallback((location: WeatherData) => {
        console.log("Selecting location:", location.id);
        setSelectedLocationId(location.id);
    }, []);

    const handleRemoveLocation = useCallback((locationId: string) => {
        console.log("Removing location:", locationId);
        setLocations(prev => prev.filter(loc => loc.id !== locationId));
        if (selectedLocationId === locationId) {
            setSelectedLocationId(null);
        }
    }, [selectedLocationId]);

    // Effect for initial location loading
    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                handleAddLocation(`${latitude},${longitude}`);
            },
            (err) => {
                console.warn(`Geolocation error: ${err.message}. Defaulting to Tokyo.`);
                handleAddLocation('Tokyo');
            },
            { timeout: 10000 }
        );
    }, [handleAddLocation]);

    // Effect for controlling globe camera
    useEffect(() => {
        if (selectedLocationId && globeRef.current) {
            const location = locations.find(loc => loc.id === selectedLocationId);
            if (location) {
                globeRef.current.pointOfView({ 
                    lat: location.current.latitude, 
                    lng: location.current.longitude, 
                    altitude: 1.5 
                }, 1000);
            }
        }
    }, [selectedLocationId, locations]);

    const selectedLocation = locations.find(loc => loc.id === selectedLocationId) || null;

    return (
        <div className="flex flex-col md:flex-row h-screen w-full bg-slate-900 font-sans">
            <main className="flex-grow h-full relative">
                <GlobeView 
                    ref={globeRef}
                    locations={locations} 
                    onLocationClick={handleSelectLocation}
                    selectedLocationId={selectedLocationId}
                />
                 {(loading && locations.length === 0) && (
                    <div className="absolute inset-0 bg-slate-900/80 flex flex-col items-center justify-center z-20">
                        <Loader className="w-16 h-16 animate-spin mb-4" />
                        <p className="text-lg">Locating you on the globe...</p>
                    </div>
                )}
                 {error && (
                     <div className="absolute top-4 left-4 right-4 bg-red-500/80 rounded-lg p-4 border border-red-400 z-20 flex items-center gap-4 animate-slideInDown">
                        <AlertTriangle className="w-8 h-8 text-white" />
                        <p>{error}</p>
                        <button onClick={() => setError(null)} className="ml-auto text-2xl leading-none p-1">&times;</button>
                    </div>
                )}
            </main>
            <Dashboard 
                locations={locations}
                selectedLocation={selectedLocation}
                onSearch={handleAddLocation}
                onSelect={handleSelectLocation}
                onRemove={handleRemoveLocation}
                loading={loading}
            />
        </div>
    );
};

export default App;
