import React, { forwardRef, useMemo, useState, useEffect, MutableRefObject } from 'react';
// The globe library doesn't ship types in this project; silence the module error with a manual declaration.
// @ts-ignore
import Globe from 'react-globe.gl';
import type { WeatherData } from '../types';

interface GlobeViewProps {
    locations: WeatherData[];
    onLocationClick: (location: WeatherData) => void;
    selectedLocationId?: string | null;
}

// Fix for error 1: Define and export GlobeMethods to correctly type the forwarded ref.
export interface GlobeMethods {
  pointOfView(pov: { lat: number; lng: number; altitude: number }, transitionMs?: number): void;
}

// Fix for error 3: Define an interface for wind arc data for type safety.
interface WindArc {
    startLat: number;
    startLng: number;
    endLat: number;
    endLng: number;
    color: string;
    speed: number;
}

// Fix for error 2: The WeatherMarker component is removed as its logic is now inlined in the htmlElement prop using manual DOM manipulation.

// Helper to calculate end point for wind arcs
const getEndPoint = (lat: number, lon: number, bearing: number, dist: number) => {
    const R = 6371; // Earth's radius in km
    const brng = (bearing * Math.PI) / 180;
    const lat1 = (lat * Math.PI) / 180;
    const lon1 = (lon * Math.PI) / 180;

    const lat2 = Math.asin(Math.sin(lat1) * Math.cos(dist / R) + Math.cos(lat1) * Math.sin(dist / R) * Math.cos(brng));
    const lon2 = lon1 + Math.atan2(Math.sin(brng) * Math.sin(dist / R) * Math.cos(lat1), Math.cos(dist / R) - Math.sin(lat1) * Math.sin(lat2));

    return [(lat2 * 180) / Math.PI, (lon2 * 180) / Math.PI];
};


const GlobeView = forwardRef<any, GlobeViewProps>(({ locations, onLocationClick, selectedLocationId }, ref) => {
    const [particles, setParticles] = useState<any[]>([]);
    // Fix for error 3: Use the WindArc type for the state.
    const [windArcs, setWindArcs] = useState<WindArc[]>([]);

    const htmlElementsData = useMemo(() => locations.map(loc => ({
        lat: loc.current.latitude,
        lng: loc.current.longitude,
        size: 70, // Corresponds to the size in CSS
        ...loc
    })), [locations]);

    useEffect(() => {
        const newParticles: any[] = [];
        // Fix for error 3: Use the WindArc type for the temporary array.
        const newArcs: WindArc[] = [];

        locations.forEach(loc => {
            const { condition, latitude, longitude, windSpeed, windDirection } = loc.current;

            // Generate particles for rain/snow
            if (condition === 'Rain' || condition === 'Snow') {
                const isSnow = condition === 'Snow';
                for (let i = 0; i < 70; i++) {
                    newParticles.push({
                        lat: latitude + (Math.random() - 0.5) * 0.8,
                        lng: longitude + (Math.random() - 0.5) * 0.8,
                        alt: Math.random() * 1.5 + 0.1,
                        radius: isSnow ? 0.2 : 0.15,
                        color: isSnow ? 'rgba(255, 255, 255, 0.8)' : 'rgba(173, 216, 230, 0.8)',
                        isSnow: isSnow,
                    });
                }
            }

            // Generate arcs for wind
            if (windSpeed > 1 && windDirection !== undefined) {
                 // More arcs for stronger wind, spread around the location
                 const numArcs = Math.max(2, Math.round(windSpeed / 3)); 
                 for (let i = 0; i < numArcs; i++) {
                     const startLat = latitude + (Math.random() - 0.5) * 1.5;
                     const startLng = longitude + (Math.random() - 0.5) * 1.5;
                     
                     const windStrengthFactor = Math.min(windSpeed / 50, 1); // 0 to 1 for wind speed up to 50km/h
                     const arcLength = 50 + windStrengthFactor * 150; // length from 50 to 200 km
                     
                     const [endLat, endLng] = getEndPoint(startLat, startLng, windDirection, arcLength);

                     newArcs.push({
                         startLat,
                         startLng,
                         endLat,
                         endLng,
                         // Color becomes more intense with speed
                         color: `rgba(200, 220, 255, ${0.2 + windStrengthFactor * 0.5})`,
                         speed: windSpeed
                     });
                 }
            }
        });

        setParticles(newParticles);
        setWindArcs(newArcs);
    }, [locations]);

    // Animation loop for particles
    useEffect(() => {
        let frameId: number;
        const animate = () => {
            setParticles(prevParticles => prevParticles.map(p => {
                let newAlt = p.alt - (p.isSnow ? 0.004 : 0.008);
                if (newAlt <= 0.01) {
                    newAlt = 1.5; // Reset altitude
                }
                return { ...p, alt: newAlt };
            }));
            frameId = requestAnimationFrame(animate);
        };
        frameId = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(frameId);
    }, []); // Runs once on mount

    return (
        <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
            <Globe
                // Use a loose ref typing to interoperate with the library's ref shape.
                ref={ref as MutableRefObject<any>}
                globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
                bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
                
                // Weather Markers
                htmlElementsData={htmlElementsData}
                // Fix for error 2: Return an HTMLElement instead of a React element, attaching event listeners manually.
                htmlElement={(d: any) => {
                    const locationData = d as WeatherData & { lat: number, lng: number, size: number };
                    const el = document.createElement('div');
                    const isSelected = locationData.id === selectedLocationId;

                    el.innerHTML = `
                        <div class="weather-marker ${isSelected ? 'selected' : ''}">
                            <div class="truncate w-full px-1">${locationData.current.location.split(',')[0]}</div>
                            <div class="temp">${Math.round(locationData.current.temperature)}°</div>
                        </div>
                    `;

                    el.style.cursor = 'pointer';
                    el.addEventListener('click', () => onLocationClick(locationData));
                    return el;
                }}
                htmlTransitionDuration={300}

                // Rain & Snow Particles
                pointsData={particles}
                pointAltitude="alt"
                pointRadius="radius"
                pointColor="color"
                
                // Wind Arcs
                arcsData={windArcs}
                arcColor="color"
                arcDashLength={0.6}
                arcDashGap={0.3}
                // Fix for error 3: Cast the arc data object to the WindArc type to safely access the 'speed' property.
                arcDashAnimateTime={(d: any) => (12000 - Math.min(10000, (d as WindArc).speed * 200))}
                arcStroke={0.2}

                // Atmosphere
                atmosphereColor="rgba(63, 131, 248, 0.4)"
                atmosphereAltitude={0.25}
            />
        </div>
    );
});

export default GlobeView;