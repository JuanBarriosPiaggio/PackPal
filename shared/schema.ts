import { z } from "zod";

export const tripDataSchema = z.object({
  destination: z.string().min(1, "Destination is required"),
  tripLength: z.number().min(1, "Trip length must be at least 1 day").max(365, "Trip length cannot exceed 365 days"),
  travelMonth: z.number().min(1).max(12),
  tripType: z.enum(["leisure", "business", "adventure", "beach", "city", "camping"]),
});

export const weatherDataSchema = z.object({
  temperature: z.number(),
  condition: z.string(),
  precipitation: z.number(),
  humidity: z.number(),
  windSpeed: z.number(),
});

export const packingItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(["core", "weather", "clothing", "toiletries"]),
  icon: z.string(),
  checked: z.boolean().default(false),
});

export const packingListSchema = z.object({
  core: z.array(packingItemSchema),
  weather: z.array(packingItemSchema),
  clothing: z.array(packingItemSchema),
  toiletries: z.array(packingItemSchema),
});

export const packingResponseSchema = z.object({
  tripData: tripDataSchema,
  weatherData: weatherDataSchema,
  packingList: packingListSchema,
});

export type TripData = z.infer<typeof tripDataSchema>;
export type WeatherData = z.infer<typeof weatherDataSchema>;
export type PackingItem = z.infer<typeof packingItemSchema>;
export type PackingList = z.infer<typeof packingListSchema>;
export type PackingResponse = z.infer<typeof packingResponseSchema>;
