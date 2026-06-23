import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, accounts, transactions, categories, Account, Transaction, Category, InsertAccount, InsertTransaction, InsertCategory } from "../drizzle/schema";
import { ENV } from "./_core/env";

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
      values.role = "admin";
      updateSet.role = "admin";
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

// Account queries
export async function createAccount(userId: number, account: Omit<InsertAccount, 'userId'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(accounts).values({
    ...account,
    userId,
  });
  return result;
}

export async function getAccountsByUserId(userId: number): Promise<Account[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(accounts).where(eq(accounts.userId, userId));
}

export async function getAccountById(userId: number, accountId: number): Promise<Account | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select()
    .from(accounts)
    .where(and(eq(accounts.userId, userId), eq(accounts.id, accountId)))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function updateAccount(userId: number, accountId: number, updates: Partial<Account>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db
    .update(accounts)
    .set(updates)
    .where(and(eq(accounts.userId, userId), eq(accounts.id, accountId)));
}

// Transaction queries
export async function createTransaction(userId: number, transaction: Omit<InsertTransaction, 'userId'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(transactions).values({
    ...transaction,
    userId,
  });
  return result;
}

export async function getTransactionsByUserId(userId: number, limit = 100, offset = 0): Promise<Transaction[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.date))
    .limit(limit)
    .offset(offset);
}

export async function getTransactionsByAccountId(userId: number, accountId: number): Promise<Transaction[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select()
    .from(transactions)
    .where(and(eq(transactions.userId, userId), eq(transactions.accountId, accountId)))
    .orderBy(desc(transactions.date));
}

export async function getTransactionById(userId: number, transactionId: number): Promise<Transaction | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.userId, userId), eq(transactions.id, transactionId)))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

// Category queries
export async function createCategory(userId: number, category: Omit<InsertCategory, 'userId'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(categories).values({
    ...category,
    userId,
  });
  return result;
}

export async function getCategoriesByUserId(userId: number): Promise<Category[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(categories).where(eq(categories.userId, userId));
}

export async function getCategoryById(userId: number, categoryId: number): Promise<Category | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select()
    .from(categories)
    .where(and(eq(categories.userId, userId), eq(categories.id, categoryId)))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

// TODO: add more feature queries here as your schema grows.
