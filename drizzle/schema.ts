import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, index } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Stocks table - Contains stock information
export const stocks = mysqlTable(
  "stocks",
  {
    id: int("id").autoincrement().primaryKey(),
    symbol: varchar("symbol", { length: 20 }).notNull().unique(),
    name: text("name").notNull(),
    sector: varchar("sector", { length: 100 }),
    industry: varchar("industry", { length: 100 }),
    currentPrice: decimal("currentPrice", { precision: 12, scale: 4 }),
    previousClose: decimal("previousClose", { precision: 12, scale: 4 }),
    volume: int("volume"),
    marketCap: varchar("marketCap", { length: 50 }),
    peRatio: decimal("peRatio", { precision: 8, scale: 2 }),
    dividendYield: decimal("dividendYield", { precision: 6, scale: 2 }),
    fiftyTwoWeekHigh: decimal("fiftyTwoWeekHigh", { precision: 12, scale: 4 }),
    fiftyTwoWeekLow: decimal("fiftyTwoWeekLow", { precision: 12, scale: 4 }),
    lastUpdated: timestamp("lastUpdated").defaultNow().notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    symbolIdx: index("symbol_idx").on(table.symbol),
    sectorIdx: index("sector_idx").on(table.sector),
  })
);

export type Stock = typeof stocks.$inferSelect;
export type InsertStock = typeof stocks.$inferInsert;

// Stock history table - Stores historical price data
export const stockHistory = mysqlTable(
  "stock_history",
  {
    id: int("id").autoincrement().primaryKey(),
    stockId: int("stockId").notNull(),
    date: timestamp("date").notNull(),
    openPrice: decimal("openPrice", { precision: 12, scale: 4 }),
    highPrice: decimal("highPrice", { precision: 12, scale: 4 }),
    lowPrice: decimal("lowPrice", { precision: 12, scale: 4 }),
    closePrice: decimal("closePrice", { precision: 12, scale: 4 }).notNull(),
    volume: int("volume"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    stockIdIdx: index("stockId_idx").on(table.stockId),
    dateIdx: index("date_idx").on(table.date),
  })
);

export type StockHistory = typeof stockHistory.$inferSelect;
export type InsertStockHistory = typeof stockHistory.$inferInsert;

// Watchlist table - User's favorite stocks
export const watchlist = mysqlTable(
  "watchlist",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    stockId: int("stockId").notNull(),
    addedAt: timestamp("addedAt").defaultNow().notNull(),
    notes: text("notes"),
  },
  (table) => ({
    userIdIdx: index("userId_idx").on(table.userId),
    stockIdIdx: index("watchlistStockId_idx").on(table.stockId),
  })
);

export type Watchlist = typeof watchlist.$inferSelect;
export type InsertWatchlist = typeof watchlist.$inferInsert;

// Alerts table - Price and market condition alerts
export const alerts = mysqlTable(
  "alerts",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    stockId: int("stockId").notNull(),
    alertType: mysqlEnum("alertType", ["price_above", "price_below", "volume_spike", "pe_ratio"]).notNull(),
    targetValue: decimal("targetValue", { precision: 12, scale: 4 }),
    isActive: int("isActive").default(1).notNull(),
    triggered: int("triggered").default(0).notNull(),
    triggeredAt: timestamp("triggeredAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("alertUserId_idx").on(table.userId),
    stockIdIdx: index("alertStockId_idx").on(table.stockId),
  })
);

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = typeof alerts.$inferInsert;

// Screening results table - Saved screening queries and results
export const screeningResults = mysqlTable(
  "screening_results",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    filters: text("filters").notNull(), // JSON string of filters
    resultCount: int("resultCount"),
    savedAt: timestamp("savedAt").defaultNow().notNull(),
    lastRun: timestamp("lastRun"),
  },
  (table) => ({
    userIdIdx: index("screeningUserId_idx").on(table.userId),
  })
);

export type ScreeningResult = typeof screeningResults.$inferSelect;
export type InsertScreeningResult = typeof screeningResults.$inferInsert;