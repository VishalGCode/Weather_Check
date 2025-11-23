export type WeatherCondition = 'Sunny' | 'Cloudy' | 'Rain' | 'Snow' | 'Thunderstorm' | 'Windy' | 'Fog' | 'Partly Cloudy';

export interface CurrentWeather {
  temperature: number;
  condition: WeatherCondition;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  location: string;
  latitude: number;
  longitude: number;
}

export interface Forecast {
  day: string;
  temperature: number;
  condition: WeatherCondition;
}

export interface WeatherData {
  id: string; // Unique identifier for each location
  current: CurrentWeather;
  forecast: Forecast[];
  advice: string;
}