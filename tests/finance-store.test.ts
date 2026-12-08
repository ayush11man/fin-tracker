import { describe, expect, it, vi } from "vitest";

vi.mock("@react-native-async-storage/async-storage", () => ({ default: {} }));

import { computeBalances, formatMoney, parseAmount, parseFinanceData } from "../lib/finance-store";

const now = new Date().toISOString();

describe("computeBalances", () => {
  it("applies income, expense and transfers on top of opening balances", () => {
    const balances = computeBalances({
      accounts: [
        { id: "bank", name: "Bank", type: "Bank", openingBalance: 10_000, createdAt: now },
        { id: "cash", name: "Cash", type: "Cash", openingBalance: 0, createdAt: now },
      ],
      transactions: [
        { id: "1", type: "income", amount: 5_000, accountId: "bank", date: now, createdAt: now },
        { id: "2", type: "expense", amount: 2_500, accountId: "bank", date: now, createdAt: now },
        { id: "3", type: "transfer", amount: 1_000, accountId: "bank", toAccountId: "cash", date: now, createdAt: now },
        { id: "4", type: "expense", amount: 300, accountId: "cash", date: now, createdAt: now },
      ],
    });
    expect(balances).toEqual({ bank: 11_500, cash: 700 });
  });
});

describe("parseAmount", () => {
  it("parses rupees into paise", () => {
    expect(parseAmount("250")).toBe(25_000);
    expect(parseAmount("1,234.5")).toBe(123_450);
    expect(parseAmount("0.1")).toBe(10);
  });
  it("rejects bad or non-positive input", () => {
    for (const bad of ["", ".", "abc", "0", "-5", "1.234", "1e3"]) expect(parseAmount(bad)).toBeNull();
  });
});

describe("formatMoney", () => {
  it("uses Indian grouping for INR", () => {
    expect(formatMoney(12_345_678, "INR")).toBe("₹1,23,456.78");
  });
});

describe("parseFinanceData", () => {
  it("rejects things that are not backups", () => {
    expect(parseFinanceData(null)).toBeNull();
    expect(parseFinanceData({ accounts: [] })).toBeNull();
    expect(
      parseFinanceData({ accounts: [], categories: [], transactions: [{ id: "x", amount: "lots", accountId: "a", date: now }] }),
    ).toBeNull();
  });
  it("accepts a valid backup and fills in missing settings", () => {
    const d = parseFinanceData({ accounts: [], categories: [], transactions: [] });
    expect(d?.settings).toEqual({ currency: "INR", theme: "system" });
  });
});
