import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { trpc } from "@/lib/trpc";

/**
 * Hook to fetch all accounts for the current user
 */
export function useAccounts() {
  return trpc.accounts.list.useQuery();
}

/**
 * Hook to fetch all transactions for the current user
 */
export function useTransactions(limit = 100, offset = 0) {
  return trpc.transactions.list.useQuery({ limit, offset });
}

/**
 * Hook to fetch all categories for the current user
 */
export function useCategories() {
  return trpc.categories.list.useQuery();
}

/**
 * Hook to create a new account
 */
export function useCreateAccount() {
  const utils = trpc.useUtils();
  
  return trpc.accounts.create.useMutation({
    onSuccess: () => {
      utils.accounts.list.invalidate();
    },
  });
}

/**
 * Hook to create a new transaction
 */
export function useCreateTransaction() {
  const utils = trpc.useUtils();
  
  return trpc.transactions.create.useMutation({
    onSuccess: () => {
      utils.transactions.list.invalidate();
      utils.accounts.list.invalidate();
    },
  });
}

/**
 * Hook to create a new category
 */
export function useCreateCategory() {
  const utils = trpc.useUtils();
  
  return trpc.categories.create.useMutation({
    onSuccess: () => {
      utils.categories.list.invalidate();
    },
  });
}

/**
 * Calculate total balance from all accounts
 */
export function calculateTotalBalance(accounts: any[]): number {
  return accounts.reduce((sum, account) => sum + (account.balance || 0), 0);
}

/**
 * Format currency amount (stored in cents) to display format
 */
export function formatCurrency(cents: number, currency = "USD"): string {
  const dollars = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(dollars);
}

/**
 * Calculate spending by category
 */
export function calculateSpendingByCategory(transactions: any[], categories: any[]) {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const spending: Record<number, { name: string; amount: number; color: string }> = {};

  transactions.forEach((tx) => {
    if (tx.type === "expense") {
      if (!spending[tx.categoryId]) {
        const category = categoryMap.get(tx.categoryId);
        spending[tx.categoryId] = {
          name: category?.name || "Unknown",
          amount: 0,
          color: category?.color || "#999999",
        };
      }
      spending[tx.categoryId].amount += tx.amount;
    }
  });

  return Object.values(spending);
}

/**
 * Get recent transactions (last N)
 */
export function getRecentTransactions(transactions: any[], count = 5) {
  return transactions.slice(0, count);
}
