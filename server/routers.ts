import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Accounts router
  accounts: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getAccountsByUserId(ctx.user.id)
    ),
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        type: z.string(),
        currency: z.string().default("USD"),
      }))
      .mutation(({ ctx, input }) =>
        db.createAccount(ctx.user.id, {
          name: input.name,
          type: input.type,
          currency: input.currency,
          balance: 0,
        })
      ),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ ctx, input }) =>
        db.getAccountById(ctx.user.id, input.id)
      ),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        balance: z.number().optional(),
      }))
      .mutation(({ ctx, input }) =>
        db.updateAccount(ctx.user.id, input.id, input)
      ),
  }),

  // Transactions router
  transactions: router({
    list: protectedProcedure
      .input(z.object({
        limit: z.number().default(100),
        offset: z.number().default(0),
      }))
      .query(({ ctx, input }) =>
        db.getTransactionsByUserId(ctx.user.id, input.limit, input.offset)
      ),
    create: protectedProcedure
      .input(z.object({
        accountId: z.number(),
        categoryId: z.number(),
        type: z.enum(["income", "expense", "transfer"]),
        amount: z.number(),
        description: z.string().optional(),
        date: z.date(),
        toAccountId: z.number().optional(),
      }))
      .mutation(({ ctx, input }) => {
        const transaction: Parameters<typeof db.createTransaction>[1] = {
          accountId: input.accountId,
          categoryId: input.categoryId,
          type: input.type,
          amount: input.amount,
          description: input.description || undefined,
          date: input.date,
          toAccountId: input.toAccountId,
        };
        return db.createTransaction(ctx.user.id, transaction);
      }),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ ctx, input }) =>
        db.getTransactionById(ctx.user.id, input.id)
      ),
    byAccount: protectedProcedure
      .input(z.object({ accountId: z.number() }))
      .query(({ ctx, input }) =>
        db.getTransactionsByAccountId(ctx.user.id, input.accountId)
      ),
  }),

  // Categories router
  categories: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getCategoriesByUserId(ctx.user.id)
    ),
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        icon: z.string(),
        color: z.string(),
        type: z.enum(["income", "expense", "transfer"]),
      }))
      .mutation(({ ctx, input }) => {
        const category: Parameters<typeof db.createCategory>[1] = {
          name: input.name,
          icon: input.icon,
          color: input.color,
          type: input.type,
        };
        return db.createCategory(ctx.user.id, category);
      }),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ ctx, input }) =>
        db.getCategoryById(ctx.user.id, input.id)
      ),
  }),
});

export type AppRouter = typeof appRouter;
