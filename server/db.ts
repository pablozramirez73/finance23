import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, stocks, InsertStock, watchlist, stockHistory, InsertStockHistory, alerts, InsertAlert, Alert, screeningResults, InsertScreeningResult } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Stock queries
export async function getStockBySymbol(symbol: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(stocks).where(eq(stocks.symbol, symbol)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllStocks() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(stocks);
}

export async function upsertStock(stock: InsertStock): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(stocks).values(stock).onDuplicateKeyUpdate({
    set: {
      currentPrice: stock.currentPrice,
      volume: stock.volume,
      marketCap: stock.marketCap,
      peRatio: stock.peRatio,
      dividendYield: stock.dividendYield,
      fiftyTwoWeekHigh: stock.fiftyTwoWeekHigh,
      fiftyTwoWeekLow: stock.fiftyTwoWeekLow,
      lastUpdated: new Date(),
    },
  });
}

// Watchlist queries
export async function getUserWatchlist(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(watchlist)
    .where(eq(watchlist.userId, userId));
}

export async function addToWatchlist(userId: number, stockId: number, notes?: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(watchlist).values({
    userId,
    stockId,
    notes,
  });
}

export async function removeFromWatchlist(userId: number, stockId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db
    .delete(watchlist)
    .where(and(eq(watchlist.userId, userId), eq(watchlist.stockId, stockId)));
}

// Stock history queries
export async function getStockHistory(stockId: number, days: number = 30) {
  const db = await getDb();
  if (!db) return [];
  
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);
  
  return await db
    .select()
    .from(stockHistory)
    .where(eq(stockHistory.stockId, stockId))
    .orderBy(stockHistory.date);
}

export async function addStockHistory(history: InsertStockHistory): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(stockHistory).values(history);
}

// Alert queries
export async function getUserAlerts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(alerts)
    .where(eq(alerts.userId, userId) && eq(alerts.isActive, 1));
}

export async function createAlert(alert: InsertAlert): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(alerts).values(alert);
}

export async function updateAlert(alertId: number, updates: Partial<Alert>): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.update(alerts).set(updates).where(eq(alerts.id, alertId));
}

// Screening results queries
export async function getUserScreeningResults(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(screeningResults)
    .where(eq(screeningResults.userId, userId))
    .orderBy(screeningResults.savedAt);
}

export async function saveScreeningResult(data: {
  userId: number;
  name: string;
  filters: string;
  resultCount?: number;
}): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(screeningResults).values({
    userId: data.userId,
    name: data.name,
    filters: data.filters,
    resultCount: data.resultCount,
  });
}
