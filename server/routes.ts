import type { Express } from "express";
import { createServer, type Server } from "http";
import { tripDataSchema, weatherDataSchema, packingResponseSchema } from "@shared/schema";
import { z } from "zod";

const OPENMETEO_BASE_URL = "https://api.open-meteo.com/v1";
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Geocoding helper function with fallbacks for common locations
  async function getCoordinates(location: string) {
    // Fallback coordinates for common locations
    const fallbackCoords: Record<string, { latitude: number; longitude: number; name: string; country: string }> = {
      'new york': { latitude: 40.7128, longitude: -74.0060, name: 'New York', country: 'United States' },
      'denver': { latitude: 39.7392, longitude: -104.9903, name: 'Denver', country: 'United States' },
      'miami': { latitude: 25.7617, longitude: -80.1918, name: 'Miami', country: 'United States' },
      'tokyo': { latitude: 35.6762, longitude: 139.6503, name: 'Tokyo', country: 'Japan' },
      'london': { latitude: 51.5074, longitude: -0.1278, name: 'London', country: 'United Kingdom' },
      'paris': { latitude: 48.8566, longitude: 2.3522, name: 'Paris', country: 'France' },
    };
    
    try {
      console.log(`Attempting to geocode location: "${location}"`);
      const url = `${GEOCODING_URL}/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`;
      console.log(`Geocoding URL: ${url}`);
      
      const response = await fetch(url);
      
      if (!response.ok) {
        console.error(`Geocoding API response not OK: ${response.status} ${response.statusText}`);
        throw new Error(`API response: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`Geocoding API response:`, data);
      
      if (!data.results || data.results.length === 0) {
        console.log(`No results from API, checking fallbacks for: "${location.toLowerCase()}"`);
        const fallback = fallbackCoords[location.toLowerCase()];
        if (fallback) {
          console.log(`Using fallback coordinates for ${location}:`, fallback);
          return fallback;
        }
        throw new Error("Location not found");
      }
      
      const result = {
        latitude: data.results[0].latitude,
        longitude: data.results[0].longitude,
        name: data.results[0].name,
        country: data.results[0].country
      };
      console.log(`Successfully geocoded ${location}:`, result);
      return result;
      
    } catch (error) {
      console.error("Geocoding error:", error);
      
      // Try fallback coordinates
      const fallback = fallbackCoords[location.toLowerCase()];
      if (fallback) {
        console.log(`Using fallback coordinates for ${location}:`, fallback);
        return fallback;
      }
      
      throw new Error("Failed to get location coordinates");
    }
  }

  // Seasonal fallback data functions
  function getSeasonalTemperature(month: number, latitude: number): number {
    // Northern hemisphere seasonal averages
    if (latitude >= 0) {
      if (month >= 12 || month <= 2) return Math.max(5 - Math.abs(latitude - 45) / 5, -10); // Winter
      if (month >= 3 && month <= 5) return 15 + Math.abs(latitude - 45) / 10; // Spring
      if (month >= 6 && month <= 8) return 25 + Math.abs(latitude - 30) / 8; // Summer
      if (month >= 9 && month <= 11) return 18 - Math.abs(latitude - 45) / 8; // Fall
    } else {
      // Southern hemisphere (seasons reversed)
      if (month >= 6 && month <= 8) return Math.max(5 - Math.abs(latitude + 45) / 5, -10); // Winter
      if (month >= 9 && month <= 11) return 15 + Math.abs(latitude + 45) / 10; // Spring
      if (month >= 12 || month <= 2) return 25 + Math.abs(latitude + 30) / 8; // Summer
      if (month >= 3 && month <= 5) return 18 - Math.abs(latitude + 45) / 8; // Fall
    }
    return 20; // Default
  }

  function getSeasonalCondition(month: number, latitude: number): string {
    const temp = getSeasonalTemperature(month, latitude);
    if (temp < 5) return "Cold";
    if (temp > 25) return "Sunny";
    return "Clear";
  }

  function getSeasonalPrecipitation(month: number, latitude: number): number {
    // General precipitation patterns
    if (Math.abs(latitude) > 60) return 3; // Higher latitudes tend to be wetter
    if (Math.abs(latitude) < 30) return 1; // Tropical/desert regions vary
    return 2; // Temperate regions
  }

  function generateFallbackForecast(month: number, latitude: number) {
    const forecast = [];
    const baseTemp = getSeasonalTemperature(month, latitude);
    const basePrecip = getSeasonalPrecipitation(month, latitude);
    const baseCondition = getSeasonalCondition(month, latitude);
    
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i + 1);
      
      // Add some daily variation to temperature
      const tempVariation = Math.floor(Math.random() * 6) - 3; // ±3 degrees
      const maxTemp = Math.ceil(baseTemp + tempVariation + 3);
      const minTemp = Math.ceil(baseTemp + tempVariation - 3);
      
      // Add some variation to precipitation
      const precipVariation = Math.random() * basePrecip * 2;
      
      forecast.push({
        date: date.toISOString().split('T')[0],
        maxTemp: maxTemp,
        minTemp: minTemp,
        precipitation: Math.round(precipVariation * 10) / 10,
        windSpeed: 12 + Math.floor(Math.random() * 8), // 12-20 km/h variation
        condition: baseCondition
      });
    }
    
    return forecast;
  }

  // Weather data helper function
  async function getWeatherData(latitude: number, longitude: number, month: number) {
    try {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1; // JavaScript months are 0-indexed
      
      let apiUrl: string;
      let startDate: string;
      let endDate: string;
      
      // Determine which API endpoint to use based on the requested month
      // Only use forecast API for current month or next month within forecast range
      const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
      const isWithinForecastRange = month === currentMonth || (month === nextMonth && now.getDate() > 15);
      
      if (isWithinForecastRange && currentYear === now.getFullYear()) {
        // Current month or next month within forecast range - use forecast API
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);
        const endForecast = new Date(now);
        endForecast.setDate(now.getDate() + 15);
        
        startDate = tomorrow.toISOString().split('T')[0];
        endDate = endForecast.toISOString().split('T')[0];
        apiUrl = `${OPENMETEO_BASE_URL}/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&start_date=${startDate}&end_date=${endDate}&timezone=auto`;
      } else {
        // For past/future months, use historical weather data from previous years for seasonal averages
        const histYear = currentYear - 1; // Use last year's data for seasonal patterns
        startDate = `${histYear}-${month.toString().padStart(2, '0')}-01`;
        endDate = `${histYear}-${month.toString().padStart(2, '0')}-28`;
        
        // Use historical weather API endpoint
        apiUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${latitude}&longitude=${longitude}&start_date=${startDate}&end_date=${endDate}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto`;
      }
      
      console.log(`Fetching weather data from: ${apiUrl}`);
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        throw new Error(`Weather API returned ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Weather API response:', JSON.stringify(data, null, 2));
      
      if (!data.daily) {
        throw new Error("No weather data available in API response");
      }
      
      // Calculate averages
      const temps = data.daily.temperature_2m_max || [];
      const minTemps = data.daily.temperature_2m_min || [];
      const precipitations = data.daily.precipitation_sum || [];
      const windSpeeds = data.daily.wind_speed_10m_max || [];
      
      if (temps.length === 0) {
        throw new Error("No temperature data available");
      }
      
      const avgMaxTemp = temps.reduce((a: number, b: number) => a + b, 0) / temps.length;
      const avgMinTemp = minTemps.reduce((a: number, b: number) => a + b, 0) / minTemps.length;
      const avgPrecipitation = precipitations.reduce((a: number, b: number) => a + b, 0) / precipitations.length;
      const avgWindSpeed = windSpeeds.reduce((a: number, b: number) => a + b, 0) / windSpeeds.length;
      
      const avgTemp = (avgMaxTemp + avgMinTemp) / 2;
      
      // Helper function to determine weather condition
      const getWeatherCondition = (temp: number, precipitation: number) => {
        if (precipitation > 5) return "Rainy";
        if (precipitation > 1) return "Partly Cloudy";
        if (temp > 25) return "Sunny";
        if (temp < 10) return "Cold";
        return "Clear";
      };

      // Determine main condition based on temperature and precipitation
      const condition = getWeatherCondition(avgTemp, avgPrecipitation);
      
      // Process daily forecast data (only for forecast API data, not historical)
      const forecast = [];
      if (isWithinForecastRange && data.daily.time) {
        const dates = data.daily.time;
        // Limit to next 7 days for cleaner UI
        const maxDays = Math.min(7, dates.length);
        
        for (let i = 0; i < maxDays; i++) {
          const dayMaxTemp = temps[i] || 0;
          const dayMinTemp = minTemps[i] || 0;
          const dayPrecip = precipitations[i] || 0;
          const dayWind = windSpeeds[i] || 0;
          const avgDayTemp = (dayMaxTemp + dayMinTemp) / 2;
          
          forecast.push({
            date: dates[i],
            maxTemp: Math.round(dayMaxTemp),
            minTemp: Math.round(dayMinTemp),
            precipitation: Math.round(dayPrecip * 10) / 10,
            windSpeed: Math.round(dayWind),
            condition: getWeatherCondition(avgDayTemp, dayPrecip)
          });
        }
      }
      
      return {
        temperature: Math.ceil(avgTemp),
        condition,
        precipitation: Math.round(avgPrecipitation * 10) / 10,
        humidity: 65, // Open-Meteo free tier doesn't include humidity, using reasonable default
        windSpeed: Math.round(avgWindSpeed),
        forecast: forecast.length > 0 ? forecast : undefined
      };
    } catch (error) {
      console.error("Weather API error:", error);
      
      // Handle rate limiting (429) with fallback data
      if (error instanceof Error && error.message.includes('429')) {
        console.log("API rate limit exceeded, using fallback seasonal data");
        
        // Create fallback weather data based on season and location
        const seasonalTemp = getSeasonalTemperature(month, latitude);
        const seasonalCondition = getSeasonalCondition(month, latitude);
        const seasonalPrecip = getSeasonalPrecipitation(month, latitude);
        const fallbackForecast = generateFallbackForecast(month, latitude);
        
        return {
          temperature: Math.ceil(seasonalTemp),
          condition: seasonalCondition,
          precipitation: seasonalPrecip,
          humidity: 65,
          windSpeed: 15,
          forecast: fallbackForecast
        };
      }
      
      throw new Error("Failed to fetch weather data");
    }
  }

  // Packing list generation logic
  function generatePackingList(tripData: any, weatherData: any) {
    const { tripLength, tripType } = tripData;
    const { temperature, precipitation, condition } = weatherData;
    
    // Core essentials (always needed)
    const coreItems = [
      { id: "passport", name: "Passport/ID", category: "core", icon: "fas fa-passport", checked: false },
      { id: "insurance", name: "Travel insurance documents", category: "core", icon: "fas fa-file-contract", checked: false },
      { id: "charger", name: "Phone charger", category: "core", icon: "fas fa-plug", checked: false },
      { id: "medications", name: "Medications", category: "core", icon: "fas fa-pills", checked: false },
      { id: "money", name: "Cash and cards", category: "core", icon: "fas fa-credit-card", checked: false },
    ];
    
    // Weather-based items
    const weatherItems = [];
    
    if (temperature < 15) {
      weatherItems.push(
        { id: "heavy-jacket", name: "Heavy jacket/coat", category: "weather", icon: "fas fa-tshirt", checked: false },
        { id: "gloves", name: "Gloves", category: "weather", icon: "fas fa-mitten", checked: false },
        { id: "scarf", name: "Scarf", category: "weather", icon: "fas fa-tshirt", checked: false }
      );
    } else if (temperature < 20) {
      weatherItems.push(
        { id: "light-jacket", name: "Light jacket", category: "weather", icon: "fas fa-tshirt", checked: false }
      );
    }
    
    if (temperature > 20) {
      weatherItems.push(
        { id: "sunglasses", name: "Sunglasses", category: "weather", icon: "fas fa-glasses", checked: false },
        { id: "sunscreen", name: "Sunscreen SPF 30+", category: "weather", icon: "fas fa-sun", checked: false }
      );
    }
    
    if (precipitation > 2 || condition.includes("Rain")) {
      weatherItems.push(
        { id: "umbrella", name: "Umbrella", category: "weather", icon: "fas fa-umbrella", checked: false },
        { id: "rain-jacket", name: "Rain jacket", category: "weather", icon: "fas fa-tshirt", checked: false }
      );
    }
    
    // Clothing items (scaled by trip length)
    const getTshirtCount = (days: number) => {
      if (days <= 3) return days;
      if (days <= 7) return days + 1; // One extra for 4-7 day trips
      return Math.min(days + 2, 12); // Cap at 12 for very long trips
    };
    
    const getPantsCount = (days: number) => {
      if (days <= 2) return 2;
      if (days <= 7) return Math.ceil(days / 2) + 1; // More generous for week trips
      return Math.ceil(days / 3) + 2; // A bit more for longer trips
    };
    
    const clothingItems = [
      { id: "tshirts", name: `T-shirts (${getTshirtCount(tripLength)})`, category: "clothing", icon: "fas fa-tshirt", checked: false },
      { id: "pants", name: `Jeans/Pants (${getPantsCount(tripLength)})`, category: "clothing", icon: "fas fa-tshirt", checked: false },
      { id: "underwear", name: `Underwear (${tripLength + 1})`, category: "clothing", icon: "fas fa-tshirt", checked: false },
      { id: "socks", name: `Socks (${tripLength + 1} pairs)`, category: "clothing", icon: "fas fa-socks", checked: false },
      { id: "shoes", name: "Comfortable walking shoes", category: "clothing", icon: "fas fa-shoe-prints", checked: false },
    ];
    
    // Add trip-type specific clothing
    if (tripType === "business") {
      clothingItems.push(
        { id: "business-attire", name: "Business attire", category: "clothing", icon: "fas fa-user-tie", checked: false },
        { id: "dress-shoes", name: "Dress shoes", category: "clothing", icon: "fas fa-shoe-prints", checked: false }
      );
    } else if (tripType === "beach") {
      clothingItems.push(
        { id: "swimwear", name: "Swimwear", category: "clothing", icon: "fas fa-swimmer", checked: false },
        { id: "flip-flops", name: "Flip-flops/sandals", category: "clothing", icon: "fas fa-shoe-prints", checked: false }
      );
    } else if (tripType === "adventure" || tripType === "camping") {
      clothingItems.push(
        { id: "hiking-boots", name: "Hiking boots", category: "clothing", icon: "fas fa-hiking", checked: false },
        { id: "outdoor-gear", name: "Outdoor gear", category: "clothing", icon: "fas fa-mountain", checked: false }
      );
    }
    
    // Toiletries (basic set)
    const toiletryItems = [
      { id: "toothbrush", name: "Toothbrush & toothpaste", category: "toiletries", icon: "fas fa-tooth", checked: false },
      { id: "shampoo", name: "Shampoo & conditioner", category: "toiletries", icon: "fas fa-pump-soap", checked: false },
      { id: "deodorant", name: "Deodorant", category: "toiletries", icon: "fas fa-spray-can", checked: false },
      { id: "face-care", name: "Face wash & moisturizer", category: "toiletries", icon: "fas fa-pump-soap", checked: false },
    ];
    
    // Add extra toiletries for longer trips
    if (tripLength > 7) {
      toiletryItems.push(
        { id: "razor", name: "Razor & shaving cream", category: "toiletries", icon: "fas fa-cut", checked: false },
        { id: "nail-care", name: "Nail clippers", category: "toiletries", icon: "fas fa-cut", checked: false }
      );
    }
    
    return {
      core: coreItems,
      weather: weatherItems,
      clothing: clothingItems,
      toiletries: toiletryItems,
    };
  }

  app.post("/api/generate-packing-list", async (req, res) => {
    try {
      const tripData = tripDataSchema.parse(req.body);
      
      // Get coordinates for the destination
      const coordinates = await getCoordinates(tripData.destination);
      
      // Get weather data
      const weatherData = await getWeatherData(coordinates.latitude, coordinates.longitude, tripData.travelMonth);
      
      // Generate packing list
      const packingList = generatePackingList(tripData, weatherData);
      
      const response = {
        tripData,
        weatherData,
        packingList,
      };
      
      res.json(response);
    } catch (error) {
      console.error("Error generating packing list:", error);
      
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          message: "Invalid request data", 
          errors: error.errors 
        });
      } else {
        res.status(500).json({ 
          message: error instanceof Error ? error.message : "Failed to generate packing list" 
        });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
