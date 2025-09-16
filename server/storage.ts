import { users, trips, packingItems, packingTemplates, sessions, type User, type InsertUser, type Trip, type InsertTrip, type PackingItemDB, type InsertPackingItem, type PackingTemplate, type InsertPackingTemplate, type Session, type InsertSession } from "@shared/schema";
import { db } from "./db";
import { eq, and, or, gt } from "drizzle-orm";

export interface IStorage {
  // User management
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  
  // Trip management
  createTrip(insertTrip: InsertTrip, userId: number): Promise<Trip>;
  getTrip(id: number, userId: number): Promise<Trip | undefined>;
  getUserTrips(userId: number): Promise<Trip[]>;
  updateTrip(id: number, userId: number, updates: Partial<InsertTrip>): Promise<Trip | undefined>;
  deleteTrip(id: number, userId: number): Promise<boolean>;
  
  // Packing items management
  createPackingItem(insertItem: InsertPackingItem, userId: number): Promise<PackingItemDB>;
  getTripPackingItems(tripId: number, userId: number): Promise<PackingItemDB[]>;
  updatePackingItem(id: number, userId: number, checked: boolean): Promise<PackingItemDB | undefined>;
  deletePackingItem(id: number, userId: number): Promise<boolean>;
  
  // Packing templates management
  createPackingTemplate(insertTemplate: InsertPackingTemplate, userId: number): Promise<PackingTemplate>;
  getUserPackingTemplates(userId: number): Promise<PackingTemplate[]>;
  getPublicPackingTemplates(): Promise<PackingTemplate[]>;
  getPackingTemplate(id: number, userId?: number): Promise<PackingTemplate | undefined>;
  updatePackingTemplate(id: number, userId: number, updates: Partial<InsertPackingTemplate>): Promise<PackingTemplate | undefined>;
  deletePackingTemplate(id: number, userId: number): Promise<boolean>;
  
  // Session management
  createSession(insertSession: InsertSession): Promise<Session>;
  getSessionByToken(token: string): Promise<Session | undefined>;
  deleteSession(token: string): Promise<boolean>;
  deleteUserSessions(userId: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User management
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Trip management
  async createTrip(insertTrip: InsertTrip, userId: number): Promise<Trip> {
    // Enforce ownership by using authenticated userId, ignoring client-supplied userId
    const { userId: _omitClientUserId, ...tripData } = insertTrip;
    const [trip] = await db
      .insert(trips)
      .values({ ...tripData, userId })
      .returning();
    return trip;
  }

  async getTrip(id: number, userId: number): Promise<Trip | undefined> {
    const [trip] = await db.select().from(trips).where(and(eq(trips.id, id), eq(trips.userId, userId)));
    return trip || undefined;
  }

  async getUserTrips(userId: number): Promise<Trip[]> {
    return await db.select().from(trips).where(eq(trips.userId, userId));
  }

  async updateTrip(id: number, userId: number, updates: Partial<InsertTrip>): Promise<Trip | undefined> {
    // Prevent ownership transfer by omitting userId from updates
    const { userId: _omitUserId, createdAt: _omitCreatedAt, ...safeUpdates } = updates;
    const [trip] = await db
      .update(trips)
      .set({ ...safeUpdates, updatedAt: new Date() })
      .where(and(eq(trips.id, id), eq(trips.userId, userId)))
      .returning();
    return trip || undefined;
  }

  async deleteTrip(id: number, userId: number): Promise<boolean> {
    const [deletedTrip] = await db
      .delete(trips)
      .where(and(eq(trips.id, id), eq(trips.userId, userId)))
      .returning({ id: trips.id });
    return deletedTrip !== undefined;
  }

  // Packing items management
  async createPackingItem(insertItem: InsertPackingItem, userId: number): Promise<PackingItemDB> {
    // Verify the user owns the trip before creating the packing item
    const trip = await db
      .select({ id: trips.id })
      .from(trips)
      .where(and(eq(trips.id, insertItem.tripId), eq(trips.userId, userId)));
    
    if (trip.length === 0) {
      throw new Error('Trip not found or access denied');
    }
    
    const [item] = await db
      .insert(packingItems)
      .values(insertItem)
      .returning();
    return item;
  }

  async getTripPackingItems(tripId: number, userId: number): Promise<PackingItemDB[]> {
    return await db
      .select({ item: packingItems })
      .from(packingItems)
      .innerJoin(trips, eq(packingItems.tripId, trips.id))
      .where(and(eq(packingItems.tripId, tripId), eq(trips.userId, userId)))
      .then(results => results.map(result => result.item));
  }

  async updatePackingItem(id: number, userId: number, checked: boolean): Promise<PackingItemDB | undefined> {
    // First verify the user owns the trip that contains this packing item
    const packingItem = await db
      .select({ id: packingItems.id, tripId: packingItems.tripId })
      .from(packingItems)
      .innerJoin(trips, eq(packingItems.tripId, trips.id))
      .where(and(eq(packingItems.id, id), eq(trips.userId, userId)));
    
    if (packingItem.length === 0) {
      return undefined;
    }
    
    const [item] = await db
      .update(packingItems)
      .set({ checked })
      .where(eq(packingItems.id, id))
      .returning();
    return item || undefined;
  }

  async deletePackingItem(id: number, userId: number): Promise<boolean> {
    // First verify the user owns the trip that contains this packing item
    const packingItem = await db
      .select({ id: packingItems.id, tripId: packingItems.tripId })
      .from(packingItems)
      .innerJoin(trips, eq(packingItems.tripId, trips.id))
      .where(and(eq(packingItems.id, id), eq(trips.userId, userId)));
    
    if (packingItem.length === 0) {
      return false;
    }
    
    const [deletedItem] = await db
      .delete(packingItems)
      .where(eq(packingItems.id, id))
      .returning({ id: packingItems.id });
    return deletedItem !== undefined;
  }

  // Packing templates management
  async createPackingTemplate(insertTemplate: InsertPackingTemplate, userId: number): Promise<PackingTemplate> {
    // Enforce ownership by using authenticated userId, ignoring client-supplied userId
    const { userId: _omitClientUserId, ...templateData } = insertTemplate;
    const [template] = await db
      .insert(packingTemplates)
      .values({ ...templateData, userId })
      .returning();
    return template;
  }

  async getUserPackingTemplates(userId: number): Promise<PackingTemplate[]> {
    return await db.select().from(packingTemplates).where(eq(packingTemplates.userId, userId));
  }

  async getPublicPackingTemplates(): Promise<PackingTemplate[]> {
    return await db.select().from(packingTemplates).where(eq(packingTemplates.isPublic, true));
  }

  async getPackingTemplate(id: number, userId?: number): Promise<PackingTemplate | undefined> {
    if (userId) {
      // If userId is provided, only return if it belongs to user or is public
      const [template] = await db
        .select()
        .from(packingTemplates)
        .where(and(
          eq(packingTemplates.id, id),
          or(eq(packingTemplates.userId, userId), eq(packingTemplates.isPublic, true))
        ));
      return template || undefined;
    } else {
      // If no userId, only return public templates
      const [template] = await db
        .select()
        .from(packingTemplates)
        .where(and(eq(packingTemplates.id, id), eq(packingTemplates.isPublic, true)));
      return template || undefined;
    }
  }

  async updatePackingTemplate(id: number, userId: number, updates: Partial<InsertPackingTemplate>): Promise<PackingTemplate | undefined> {
    // Prevent ownership transfer by omitting userId from updates
    const { userId: _omitUserId, createdAt: _omitCreatedAt, ...safeUpdates } = updates;
    const [template] = await db
      .update(packingTemplates)
      .set({ ...safeUpdates, updatedAt: new Date() })
      .where(and(eq(packingTemplates.id, id), eq(packingTemplates.userId, userId)))
      .returning();
    return template || undefined;
  }

  async deletePackingTemplate(id: number, userId: number): Promise<boolean> {
    const [deletedTemplate] = await db
      .delete(packingTemplates)
      .where(and(eq(packingTemplates.id, id), eq(packingTemplates.userId, userId)))
      .returning({ id: packingTemplates.id });
    return deletedTemplate !== undefined;
  }

  // Session management
  async createSession(insertSession: InsertSession): Promise<Session> {
    const [session] = await db
      .insert(sessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async getSessionByToken(token: string): Promise<Session | undefined> {
    // Enforce session expiry by only returning non-expired sessions
    const [session] = await db
      .select()
      .from(sessions)
      .where(and(
        eq(sessions.token, token),
        gt(sessions.expiresAt, new Date())
      ));
    return session || undefined;
  }

  async deleteSession(token: string): Promise<boolean> {
    const [deletedSession] = await db
      .delete(sessions)
      .where(eq(sessions.token, token))
      .returning({ id: sessions.id });
    return deletedSession !== undefined;
  }

  async deleteUserSessions(userId: number): Promise<boolean> {
    const deletedSessions = await db
      .delete(sessions)
      .where(eq(sessions.userId, userId))
      .returning({ id: sessions.id });
    return deletedSessions.length > 0;
  }
}

export const storage = new DatabaseStorage();
