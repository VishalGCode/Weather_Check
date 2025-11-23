// If you install the official SDK or its types later, remove this ts-ignore.
// @ts-ignore
import { GoogleGenAI, Type } from "@google/genai";
import type { WeatherData } from "../types";

// This will return the data from the API, the ID will be added in the App component
type RawWeatherData = Omit<WeatherData, 'id'>;

const fetchWeatherData = async (location: string): Promise<RawWeatherData> => {
const API_KEY = (import.meta as any).env?.VITE_API_KEY;
if (!API_KEY) {
    throw new Error("VITE_API_KEY environment variable not set");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

    const weatherSchema = {
        type: Type.OBJECT,
        properties: {
            current: {
                type: Type.OBJECT,
                properties: {
                    temperature: { type: Type.NUMBER, description: "Temperature in Celsius." },
                    condition: {
                        type: Type.STRING,
                        enum: ['Sunny', 'Cloudy', 'Rain', 'Snow', 'Thunderstorm', 'Windy', 'Fog', 'Partly Cloudy'],
                        description: "The current weather condition."
                    },
                    humidity: { type: Type.NUMBER, description: "Humidity percentage." },
                    windSpeed: { type: Type.NUMBER, description: "Wind speed in km/h." },
                    windDirection: { type: Type.NUMBER, description: "Wind direction in degrees (0-360, where 0 is North)." },
                    location: { type: Type.STRING, description: "The resolved city and country name." },
                    latitude: { type: Type.NUMBER, description: "The latitude of the location." },
                    longitude: { type: Type.NUMBER, description: "The longitude of the location." },
                },
                required: ["temperature", "condition", "humidity", "windSpeed", "windDirection", "location", "latitude", "longitude"]
            },
            forecast: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        day: { type: Type.STRING, description: "Day of the week (e.g., Monday)." },
                        temperature: { type: Type.NUMBER, description: "Predicted temperature in Celsius." },
                        condition: {
                            type: Type.STRING,
                            enum: ['Sunny', 'Cloudy', 'Rain', 'Snow', 'Thunderstorm', 'Windy', 'Fog', 'Partly Cloudy'],
                            description: "Predicted weather condition."
                        }
                    },
                    required: ["day", "temperature", "condition"]
                }
            },
            advice: {
                type: Type.STRING,
                description: "A short, friendly piece of advice based on the current weather (e.g., 'Don't forget your umbrella!')."
            }
        },
        required: ["current", "forecast", "advice"]
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Provide the current weather, a 5-day forecast, some advice, wind direction in degrees (0-360), and the precise latitude and longitude for the location: ${location}. Resolve the location name if it is coordinates.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: weatherSchema,
            }
        });

        // Guard against undefined response.text and try a common alternate SDK shape
        const text = (response.text ?? '').trim();
        const altText = ((response as any).output?.[0]?.content?.[0]?.text as string | undefined)?.trim() ?? '';
        const jsonText = text || altText;

        if (!jsonText) {
            throw new Error("Empty response from Gemini API.");
        }

        const data: RawWeatherData = JSON.parse(jsonText);
        
        if (data.forecast.length > 5) {
            data.forecast = data.forecast.slice(0, 5);
        }

        return data;

    } catch (error) {
        console.error("Error fetching weather data from Gemini:", error);
        throw new Error("Failed to parse weather data from Gemini API.");
    }
};

export { fetchWeatherData };