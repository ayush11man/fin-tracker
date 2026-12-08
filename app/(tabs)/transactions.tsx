import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";

import { AddButton, Chip, EmptyState, ScreenHeader, TransactionRow } from "@/components/finance-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { type Transaction, type TxType, sortByDateDesc, useFinance, useMoney } from "@/lib/finance-store";

function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 864e5);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export default function TransactionsScreen() {
  const router = useRouter();
  const colors = useColors();
  const money = useMoney();
  const { data, ready } = useFinance();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | TxType>("all");
  const [accountFilter, setAccountFilter] = useState<string | null>(null);

  const groups = useMemo(() => {
    const q = search.trim().toLowerCase();
    const catName = (id?: string) => data.categories.find((c) => c.id === id)?.name ?? "";
    const filtered = sortByDateDesc(data.transactions).filter((t) => {
      if (filter !== "all" && t.type !== filter) return false;
      if (accountFilter && t.accountId !== accountFilter && t.toAccountId !== accountFilter) return false;
      if (!q) return true;
      return (
        (t.description ?? "").toLowerCase().includes(q) ||
        catName(t.categoryId).toLowerCase().includes(q) ||
        (t.amount / 100).toString().includes(q)
      );
    });
    const map = new Map<string, Transaction[]>();
    filtered.forEach((t) => {
      const key = new Date(t.date).toDateString();
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    });
    return [...map.values()];
  }, [data.transactions, data.categories, search, filter, accountFilter]);

  const count = groups.reduce((n, g) => n + g.length, 0);

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 96 }} className="bg-background" keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Transactions" subtitle={`${count} shown`} />

        <View className="px-6 py-4 gap-3">
          <TextInput
            placeholder="Search notes, categories or amounts…"
            placeholderTextColor={colors.muted}
            value={search}
            onChangeText={setSearch}
            className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {(["all", "expense", "income", "transfer"] as const).map((t) => (
              <Chip key={t} label={t[0].toUpperCase() + t.slice(1)} active={filter === t} onPress={() => setFilter(t)} />
            ))}
          </ScrollView>
          {data.accounts.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              <Chip label="All accounts" active={!accountFilter} onPress={() => setAccountFilter(null)} />
              {data.accounts.map((a) => (
                <Chip key={a.id} label={a.name} active={accountFilter === a.id} onPress={() => setAccountFilter(a.id)} />
              ))}
            </ScrollView>
          )}
        </View>

        <View className="px-6">
          {!ready ? (
            <Text className="text-muted text-center py-8">Loading…</Text>
          ) : count === 0 ? (
            <EmptyState
              message={data.transactions.length === 0 ? "No transactions yet." : "Nothing matches these filters."}
              actionLabel={data.transactions.length === 0 ? "Add transaction" : undefined}
              onAction={() => router.push("/add-transaction")}
            />
          ) : (
            groups.map((txs) => {
              const dayNet = txs.reduce((s, t) => s + (t.type === "income" ? t.amount : t.type === "expense" ? -t.amount : 0), 0);
              return (
                <View key={txs[0].date} className="mb-5">
                  <View className="flex-row justify-between">
                    <Text className="text-xs font-semibold text-muted uppercase">{dayLabel(txs[0].date)}</Text>
                    {dayNet !== 0 && (
                      <Text className="text-xs text-muted">
                        {dayNet > 0 ? "+" : "−"}
                        {money(Math.abs(dayNet))}
                      </Text>
                    )}
                  </View>
                  {txs.map((tx) => (
                    <TransactionRow key={tx.id} tx={tx} />
                  ))}
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
      <AddButton onPress={() => router.push("/add-transaction")} />
    </ScreenContainer>
  );
}
