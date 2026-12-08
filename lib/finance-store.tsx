import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

/**
 * On-device finance store.
 *
 * All data lives in AsyncStorage (localStorage on the web), so the app works
 * without a server or login. Amounts are stored in minor units (paise/cents).
 * Account balances are never stored: they are derived from the opening balance
 * plus every transaction, so editing or deleting a transaction can't make a
 * balance drift.
 */

export type TxType = "income" | "expense" | "transfer";
export type CategoryType = "income" | "expense";
export type ThemePref = "system" | "light" | "dark";

export type Account = {
  id: string;
  name: string;
  type: string;
  openingBalance: number;
  createdAt: string;
};

export type Category = {
  id: string;
  name: string;
  color: string;
  type: CategoryType;
};

export type Transaction = {
  id: string;
  type: TxType;
  amount: number; // always positive, minor units
  accountId: string;
  toAccountId?: string; // transfers only
  categoryId?: string; // not used for transfers
  description?: string;
  date: string; // ISO
  createdAt: string;
};

export type Settings = {
  currency: string;
  theme: ThemePref;
};

export type FinanceData = {
  version: 1;
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  settings: Settings;
};

const STORAGE_KEY = "fin-tracker:data:v1";

export const ACCOUNT_TYPES = ["Bank", "Savings", "Cash", "Credit Card", "Wallet", "Investment"];

export const CURRENCIES = [
  { code: "INR", label: "Indian Rupee (₹)" },
  { code: "USD", label: "US Dollar ($)" },
  { code: "EUR", label: "Euro (€)" },
  { code: "GBP", label: "British Pound (£)" },
];

export const CATEGORY_COLORS = [
  "#FF6B6B", "#4ECDC4", "#F4B400", "#95E1D3", "#7C83FD", "#FF9F68",
  "#A06CD5", "#22C55E", "#0EA5E9", "#F472B6", "#94A3B8", "#84CC16",
];

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function defaultData(): FinanceData {
  const now = new Date().toISOString();
  const cat = (name: string, color: string, type: CategoryType): Category => ({ id: newId(), name, color, type });
  return {
    version: 1,
    accounts: [
      { id: newId(), name: "Bank", type: "Bank", openingBalance: 0, createdAt: now },
      { id: newId(), name: "Cash", type: "Cash", openingBalance: 0, createdAt: now },
    ],
    categories: [
      cat("Food", "#FF6B6B", "expense"),
      cat("Transport", "#4ECDC4", "expense"),
      cat("Shopping", "#F472B6", "expense"),
      cat("Bills", "#7C83FD", "expense"),
      cat("Entertainment", "#F4B400", "expense"),
      cat("Health", "#FF9F68", "expense"),
      cat("Education", "#0EA5E9", "expense"),
      cat("Other", "#94A3B8", "expense"),
      cat("Salary", "#22C55E", "income"),
      cat("Pocket money", "#84CC16", "income"),
      cat("Gift", "#A06CD5", "income"),
      cat("Other income", "#95E1D3", "income"),
    ],
    transactions: [],
    settings: { currency: "INR", theme: "system" },
  };
}

/** Checks an imported/stored object has the right shape. Returns null if not. */
export function parseFinanceData(raw: unknown): FinanceData | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as Partial<FinanceData>;
  if (!Array.isArray(d.accounts) || !Array.isArray(d.categories) || !Array.isArray(d.transactions)) {
    return null;
  }
  const isNum = (n: unknown) => typeof n === "number" && Number.isFinite(n);
  const accountsOk = d.accounts.every((a) => a && typeof a.id === "string" && typeof a.name === "string" && isNum(a.openingBalance));
  const catsOk = d.categories.every((c) => c && typeof c.id === "string" && typeof c.name === "string");
  const txOk = d.transactions.every(
    (t) => t && typeof t.id === "string" && isNum(t.amount) && typeof t.accountId === "string" && !Number.isNaN(Date.parse(t.date)),
  );
  if (!accountsOk || !catsOk || !txOk) return null;
  return {
    version: 1,
    accounts: d.accounts,
    categories: d.categories,
    transactions: d.transactions,
    settings: { currency: d.settings?.currency ?? "INR", theme: d.settings?.theme ?? "system" },
  };
}

// ---------- pure helpers ----------

export function computeBalances(data: Pick<FinanceData, "accounts" | "transactions">) {
  const balances: Record<string, number> = {};
  data.accounts.forEach((a) => (balances[a.id] = a.openingBalance));
  data.transactions.forEach((t) => {
    if (t.type === "income") balances[t.accountId] = (balances[t.accountId] ?? 0) + t.amount;
    else if (t.type === "expense") balances[t.accountId] = (balances[t.accountId] ?? 0) - t.amount;
    else {
      balances[t.accountId] = (balances[t.accountId] ?? 0) - t.amount;
      if (t.toAccountId) balances[t.toAccountId] = (balances[t.toAccountId] ?? 0) + t.amount;
    }
  });
  return balances;
}

export function formatMoney(minor: number, currency = "INR", opts: { compact?: boolean } = {}) {
  const locale = currency === "INR" ? "en-IN" : "en-US";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: opts.compact ? "compact" : "standard",
      maximumFractionDigits: opts.compact ? 1 : 2,
      minimumFractionDigits: opts.compact ? 0 : Number.isInteger(minor / 100) ? 0 : 2,
    }).format(minor / 100);
  } catch {
    return `${currency} ${(minor / 100).toFixed(2)}`;
  }
}

/** Parses "1,234.50" → 123450 minor units. Returns null for invalid/≤0 input. */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[,\s]/g, "");
  if (!/^\d*\.?\d{0,2}$/.test(cleaned) || cleaned === "" || cleaned === ".") return null;
  const value = Math.round(parseFloat(cleaned) * 100);
  return value > 0 ? value : null;
}

export function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function isSameMonth(iso: string, ref: Date) {
  const d = new Date(iso);
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
}

export function sortByDateDesc(txs: Transaction[]) {
  return [...txs].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

// ---------- context ----------

type FinanceContextValue = {
  ready: boolean;
  data: FinanceData;
  balances: Record<string, number>;
  totalBalance: number;
  addTransaction: (tx: Omit<Transaction, "id" | "createdAt">) => void;
  updateTransaction: (id: string, tx: Omit<Transaction, "id" | "createdAt">) => void;
  deleteTransaction: (id: string) => void;
  addAccount: (a: Omit<Account, "id" | "createdAt">) => void;
  updateAccount: (id: string, a: Partial<Omit<Account, "id" | "createdAt">>) => void;
  deleteAccount: (id: string) => void;
  addCategory: (c: Omit<Category, "id">) => void;
  deleteCategory: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  replaceAll: (d: FinanceData) => void;
  resetAll: () => void;
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<FinanceData>(() => defaultData());
  const loaded = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const parsed = raw ? parseFinanceData(JSON.parse(raw)) : null;
        if (!cancelled && parsed) setData(parsed);
      } catch (e) {
        console.warn("[finance] failed to load saved data", e);
      } finally {
        if (!cancelled) {
          loaded.current = true;
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist after the first load so we never overwrite saved data with defaults.
  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch((e) =>
      console.warn("[finance] failed to save", e),
    );
  }, [data]);

  const balances = useMemo(() => computeBalances(data), [data]);
  const totalBalance = useMemo(
    () => data.accounts.reduce((sum, a) => sum + (balances[a.id] ?? 0), 0),
    [data.accounts, balances],
  );

  const addTransaction = useCallback((tx: Omit<Transaction, "id" | "createdAt">) => {
    setData((d) => ({
      ...d,
      transactions: [...d.transactions, { ...tx, id: newId(), createdAt: new Date().toISOString() }],
    }));
  }, []);

  const updateTransaction = useCallback((id: string, tx: Omit<Transaction, "id" | "createdAt">) => {
    setData((d) => ({
      ...d,
      transactions: d.transactions.map((t) => (t.id === id ? { ...tx, id, createdAt: t.createdAt } : t)),
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setData((d) => ({ ...d, transactions: d.transactions.filter((t) => t.id !== id) }));
  }, []);

  const addAccount = useCallback((a: Omit<Account, "id" | "createdAt">) => {
    setData((d) => ({ ...d, accounts: [...d.accounts, { ...a, id: newId(), createdAt: new Date().toISOString() }] }));
  }, []);

  const updateAccount = useCallback((id: string, a: Partial<Omit<Account, "id" | "createdAt">>) => {
    setData((d) => ({ ...d, accounts: d.accounts.map((x) => (x.id === id ? { ...x, ...a } : x)) }));
  }, []);

  /** Deletes the account and every transaction that touches it. */
  const deleteAccount = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      accounts: d.accounts.filter((a) => a.id !== id),
      transactions: d.transactions.filter((t) => t.accountId !== id && t.toAccountId !== id),
    }));
  }, []);

  const addCategory = useCallback((c: Omit<Category, "id">) => {
    setData((d) => ({ ...d, categories: [...d.categories, { ...c, id: newId() }] }));
  }, []);

  /** Transactions keep working: they just show as "Uncategorised". */
  const deleteCategory = useCallback((id: string) => {
    setData((d) => ({ ...d, categories: d.categories.filter((c) => c.id !== id) }));
  }, []);

  const updateSettings = useCallback((s: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...s } }));
  }, []);

  const replaceAll = useCallback((next: FinanceData) => setData(next), []);
  const resetAll = useCallback(() => setData(defaultData()), []);

  const value = useMemo(
    () => ({
      ready,
      data,
      balances,
      totalBalance,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addAccount,
      updateAccount,
      deleteAccount,
      addCategory,
      deleteCategory,
      updateSettings,
      replaceAll,
      resetAll,
    }),
    [ready, data, balances, totalBalance, addTransaction, updateTransaction, deleteTransaction, addAccount, updateAccount, deleteAccount, addCategory, deleteCategory, updateSettings, replaceAll, resetAll],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used within FinanceProvider");
  return ctx;
}

/** Convenience: format money in the user's chosen currency. */
export function useMoney() {
  const { data } = useFinance();
  const currency = data.settings.currency;
  return useCallback(
    (minor: number, opts?: { compact?: boolean }) => formatMoney(minor, currency, opts),
    [currency],
  );
}
