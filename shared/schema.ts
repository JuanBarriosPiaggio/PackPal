import { z } from "zod";
import { pgTable, serial, varchar, text, integer, timestamp, boolean, json, pgEnum, unique } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";

// Remove enums for now to maintain compatibility with existing database

export const tripDataSchema = z.object({
  destination: z.string().min(1, "Destination is required"),
  tripLength: z.number().min(1, "Trip length must be at least 1 day").max(365, "Trip length cannot exceed 365 days"),
  travelMonth: z.number().min(1).max(12),
  tripType: z.enum(["leisure", "business", "adventure", "beach", "city", "camping"]),
});

export const dailyForecastSchema = z.object({
  date: z.string(),
  maxTemp: z.number(),
  minTemp: z.number(),
  precipitation: z.number(),
  windSpeed: z.number(),
  condition: z.string(),
});

export const weatherDataSchema = z.object({
  temperature: z.number(),
  condition: z.string(),
  precipitation: z.number(),
  humidity: z.number(),
  windSpeed: z.number(),
  forecast: z.array(dailyForecastSchema).optional(),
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
export type DailyForecast = z.infer<typeof dailyForecastSchema>;
export type PackingItem = z.infer<typeof packingItemSchema>;
export type PackingList = z.infer<typeof packingListSchema>;
export type PackingResponse = z.infer<typeof packingResponseSchema>;

// Database Tables
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

export const trips = pgTable("trips", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  destination: varchar("destination", { length: 255 }).notNull(),
  tripLength: integer("trip_length").notNull(),
  travelMonth: integer("travel_month").notNull(),
  tripType: varchar("trip_type", { length: 50 }).notNull(),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  weatherData: json("weather_data"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

export const packingItems = pgTable("packing_items", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id").references(() => trips.id, { onDelete: "cascade" }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  icon: varchar("icon", { length: 100 }),
  checked: boolean("checked").default(false).notNull(),
  isCustom: boolean("is_custom").default(false).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const packingTemplates = pgTable("packing_templates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  tripType: varchar("trip_type", { length: 50 }),
  items: json("items").notNull(),
  isPublic: boolean("is_public").default(false).notNull(),
  usageCount: integer("usage_count").default(0).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address", { length: 45 }),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  trips: many(trips),
  packingTemplates: many(packingTemplates),
  sessions: many(sessions),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const tripsRelations = relations(trips, ({ one, many }) => ({
  user: one(users, { fields: [trips.userId], references: [users.id] }),
  packingItems: many(packingItems),
}));

export const packingItemsRelations = relations(packingItems, ({ one }) => ({
  trip: one(trips, { fields: [packingItems.tripId], references: [trips.id] }),
}));

export const packingTemplatesRelations = relations(packingTemplates, ({ one }) => ({
  user: one(users, { fields: [packingTemplates.userId], references: [users.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTripSchema = createInsertSchema(trips).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPackingItemSchema = createInsertSchema(packingItems).omit({ id: true, createdAt: true });
export const insertPackingTemplateSchema = createInsertSchema(packingTemplates).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSessionSchema = createInsertSchema(sessions).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Trip = typeof trips.$inferSelect;
export type InsertTrip = z.infer<typeof insertTripSchema>;
export type PackingItemDB = typeof packingItems.$inferSelect;
export type InsertPackingItem = z.infer<typeof insertPackingItemSchema>;
export type PackingTemplate = typeof packingTemplates.$inferSelect;
export type InsertPackingTemplate = z.infer<typeof insertPackingTemplateSchema>;
export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
