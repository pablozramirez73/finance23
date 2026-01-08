import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  getAllStocks,
  getUserWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  getUserAlerts,
  createAlert,
  updateAlert,
  getUserScreeningResults,
  saveScreeningResult,
} from "./db";
import {
  getGlobalQuote,
  getCompanyOverview,
  getDailyTimeSeries,
  searchSymbols,
  getIntradayTimeSeries,
} from "./services/alphavantage";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Stock screening and data
  stocks: router({
    search: publicProcedure
      .input(z.object({ keywords: z.string().min(1) }))
      .query(async ({ input }) => {
        return await searchSymbols(input.keywords);
      }),

    getQuote: publicProcedure
      .input(z.object({ symbol: z.string() }))
      .query(async ({ input }) => {
        return await getGlobalQuote(input.symbol);
      }),

    getOverview: publicProcedure
      .input(z.object({ symbol: z.string() }))
      .query(async ({ input }) => {
        return await getCompanyOverview(input.symbol);
      }),

    getDailyData: publicProcedure
      .input(z.object({ symbol: z.string(), outputSize: z.enum(['compact', 'full']).optional() }))
      .query(async ({ input }) => {
        return await getDailyTimeSeries(input.symbol, input.outputSize || 'compact');
      }),

    getIntradayData: publicProcedure
      .input(z.object({ symbol: z.string(), interval: z.enum(['1min', '5min', '15min', '30min', '60min']).optional() }))
      .query(async ({ input }) => {
        return await getIntradayTimeSeries(input.symbol, input.interval || '5min');
      }),

    list: publicProcedure.query(async () => {
      return await getAllStocks();
    }),
  }),

  // Watchlist management
  watchlist: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) return [];
      return await getUserWatchlist(ctx.user.id);
    }),

    add: protectedProcedure
      .input(z.object({ stockId: z.number(), notes: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error('Unauthorized');
        await addToWatchlist(ctx.user.id, input.stockId, input.notes);
        return { success: true };
      }),

    remove: protectedProcedure
      .input(z.object({ stockId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error('Unauthorized');
        await removeFromWatchlist(ctx.user.id, input.stockId);
        return { success: true };
      }),
  }),

  // Alerts management
  alerts: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) return [];
      return await getUserAlerts(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          stockId: z.number(),
          alertType: z.enum(['price_above', 'price_below', 'volume_spike', 'pe_ratio']),
          targetValue: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error('Unauthorized');
        await createAlert({
          userId: ctx.user.id,
          stockId: input.stockId,
          alertType: input.alertType,
          targetValue: input.targetValue ? input.targetValue.toString() : undefined,
        });
        return { success: true };
      }),

    update: protectedProcedure
      .input(
        z.object({
          alertId: z.number(),
          isActive: z.number().optional(),
          triggered: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error('Unauthorized');
        await updateAlert(input.alertId, {
          isActive: input.isActive,
          triggered: input.triggered,
        });
        return { success: true };
      }),
  }),

  // Screening results
  screening: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) return [];
      return await getUserScreeningResults(ctx.user.id);
    }),

    save: protectedProcedure
      .input(
        z.object({
          name: z.string(),
          filters: z.record(z.string(), z.unknown()),
          resultCount: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error('Unauthorized');
        await saveScreeningResult({
          userId: ctx.user.id,
          name: input.name,
          filters: JSON.stringify(input.filters),
          resultCount: input.resultCount,
        });
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
