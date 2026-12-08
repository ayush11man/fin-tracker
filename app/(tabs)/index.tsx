import { useRouter } from "expo-router";
import { useMemo } from "react";
import { TouchableOpacity, ScrollView, Text, View } from "react-native";

import { AddButton, EmptyState, SectionTitle, TransactionRow } from "@/components/finance-ui";
import { ScreenContainer } from "@/components/screen-container";
import { isSameMonth, sortByDateDesc, useFinance, useMoney } from "@/lib/finance-store";

export default function HomeScreen() {
  const router = useRouter();
  const money = useMoney();
  const { data, ready, totalBalance } = useFinance();

  const now = new Date();
  const { income, expense, recent, topCategories } = useMemo(() => {
    const thisMonth = data.transactions.filter((t) => isSameMonth(t.date, now));
    const income = thisMonth.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = thisMonth.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const byCat = new Map<string, number>();
    thisMonth
      .filter((t) => t.type === "expense")
      .forEach((t) => byCat.set(t.categoryId ?? "", (byCat.get(t.categoryId ?? "") ?? 0) + t.amount));
    const topCategories = [...byCat.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([id, amount]) => {
        const c = data.categories.find((x) => x.id === id);
        return { id, amount, name: c?.name ?? "Uncategorised", color: c?.color ?? "#94A3B8" };
      });
    return { income, expense, recent: sortByDateDesc(data.transactions).slice(0, 6), topCategories };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.transactions, data.categories]);

  const net = income - expense;
  const monthName = now.toLocaleString(undefined, { month: "long" });

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 96 }} className="bg-background">
        <View className="bg-primary px-6 pt-6 pb-8">
          <Text className="text-sm text-white opacity-80">Total balance</Text>
          <Text className="text-4xl font-bold text-white mt-1">{ready ? money(totalBalance) : "—"}</Text>
          <Text className="text-xs text-white opacity-70 mt-1">
            across {data.accounts.length} account{data.accounts.length === 1 ? "" : "s"}
          </Text>
        </View>

        <View className="px-6 -mt-5">
          <View className="bg-surface border border-border rounded-2xl p-4">
            <Text className="text-xs text-muted mb-3">{monthName} so far</Text>
            <View className="flex-row">
              <View className="flex-1">
                <Text className="text-xs text-muted">Income</Text>
                <Text className="text-lg font-bold text-success">{money(income)}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-xs text-muted">Spent</Text>
                <Text className="text-lg font-bold text-error">{money(expense)}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-xs text-muted">Net</Text>
                <Text className={`text-lg font-bold ${net >= 0 ? "text-success" : "text-error"}`}>
                  {net < 0 ? "−" : ""}
                  {money(Math.abs(net))}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {topCategories.length > 0 && (
          <View className="px-6 pt-6">
            <SectionTitle>Where it went this month</SectionTitle>
            <View className="flex-row h-3 rounded-full overflow-hidden bg-surface">
              {topCategories.map((c) => (
                <View key={c.id} style={{ flex: c.amount, backgroundColor: c.color }} />
              ))}
              {expense > topCategories.reduce((s, c) => s + c.amount, 0) && (
                <View style={{ flex: expense - topCategories.reduce((s, c) => s + c.amount, 0), backgroundColor: "#CBD5E1" }} />
              )}
            </View>
            <View className="flex-row flex-wrap gap-x-4 gap-y-1 mt-2">
              {topCategories.map((c) => (
                <View key={c.id} className="flex-row items-center gap-1.5">
                  <View className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                  <Text className="text-xs text-muted">
                    {c.name} {money(c.amount, { compact: true })}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View className="px-6 pt-6">
          <View className="flex-row justify-between items-center mb-1">
            <SectionTitle>Recent</SectionTitle>
            {recent.length > 0 && (
              <TouchableOpacity onPress={() => router.push("/transactions")}>
                <Text className="text-primary text-sm font-semibold mb-2">See all</Text>
              </TouchableOpacity>
            )}
          </View>
          {!ready ? (
            <Text className="text-muted text-center py-8">Loading…</Text>
          ) : recent.length === 0 ? (
            <EmptyState
              message="No transactions yet. Add your first one to start tracking."
              actionLabel="Add transaction"
              onAction={() => router.push("/add-transaction")}
            />
          ) : (
            recent.map((tx) => <TransactionRow key={tx.id} tx={tx} showDate />)
          )}
        </View>
      </ScrollView>

      <AddButton onPress={() => router.push("/add-transaction")} />
    </ScreenContainer>
  );
}
