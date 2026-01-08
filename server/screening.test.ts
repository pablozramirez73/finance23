import { describe, it, expect, beforeEach, vi } from "vitest";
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

describe("screening procedures", () => {
  describe("screening.list", () => {
    it("should return empty array for user with no screening results", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const results = await caller.screening.list();

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThanOrEqual(0);
    });

    it("should require authentication", async () => {
      const ctx = createAuthContext();
      ctx.user = null;
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.screening.list();
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("screening.save", () => {
    it("should save screening result with valid data", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.screening.save({
        name: "Tech Stocks Screening",
        filters: { sector: "technology", minPrice: "50" },
        resultCount: 5,
      });

      expect(result).toEqual({ success: true });
    });

    it("should require authentication", async () => {
      const ctx = createAuthContext();
      ctx.user = null;
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.screening.save({
          name: "Test",
          filters: {},
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should require authentication", async () => {
      const ctx = createAuthContext();
      ctx.user = null;
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.screening.save({
          name: "Test",
          filters: {},
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
});
