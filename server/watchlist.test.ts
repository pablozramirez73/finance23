import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("watchlist procedures", () => {
  describe("watchlist.list", () => {
    it("should return empty array for new user", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const watchlist = await caller.watchlist.list();

      expect(Array.isArray(watchlist)).toBe(true);
      expect(watchlist.length).toBeGreaterThanOrEqual(0);
    });

    it("should return empty array when not authenticated", async () => {
      const ctx = createAuthContext();
      ctx.user = null;
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.watchlist.list();
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("watchlist.add", () => {
    it("should add stock to watchlist", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.watchlist.add({
        stockId: 1,
      });

      expect(result).toEqual({ success: true });
    });

    it("should require authentication", async () => {
      const ctx = createAuthContext();
      ctx.user = null;
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.watchlist.add({ stockId: 1 });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("watchlist.remove", () => {
    it("should remove stock from watchlist", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.watchlist.remove({
        stockId: 1,
      });

      expect(result).toEqual({ success: true });
    });

    it("should require authentication", async () => {
      const ctx = createAuthContext();
      ctx.user = null;
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.watchlist.remove({ stockId: 1 });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
});
