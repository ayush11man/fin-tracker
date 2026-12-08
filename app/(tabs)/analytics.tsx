import { useMemo, useState } from "react";
import { TouchableOpacity, ScrollView, Text, View } from "react-native";

import { EmptyState, ScreenHeader, SectionTitle } from "@/components/finance-ui";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { isSameMonth, useFinance, useMoney } from "@/lib/finance-store";

const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);

export default function AnalyticsScreen() {
  const colors = useColors();
  const money = useMoney();
  const { data } = useFinance();
  const thisMonth = addMonths(new Date(), 0);
  const [month, setMonth] = useState(thisMonth);
  const atCurrent = month.getTime() >= thisMonth.getTime();

  const { income, expense, byCategory, days } = useMemo(() => {
    const txs = data.transactions.filter((t) => isSameMonth(t.date, month));
    const income = txs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expenses = txs.filter((t) => t.type === "expense");
    const expense = expenses.reduce((s, t) => s + t.amount, 0);
    const map = new Map<string, { name: string; color: string; amount: number; count: number }>();
    expenses.forEach((t) => {
      const c = data.categories.find((x) => x.id === t.categoryId);
      const key = c?.id ?? "none";
      const entry = map.get(key) ?? { name: c?.name ?? "Uncategorised", color: c?.color ?? "#94A3B8", amount: 0, count: 0 };
      entry.amount += t.amount;
      entry.count += 1;
      map.set(key, entry);
    });
    const now = new Date();
    const days = isSameMonth(now.toISOString(), month)
      ? now.getDate()
      : new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return { income, expense, byCategory: [...map.values()].sort((a, b) => b.amount - a.amount), days };
  }, [data.transactions, data.categories, month]);

  const trend = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const m = addMonths(month, i - 5);
      const txs = data.transactions.filter((t) => isSameMonth(t.date, m));
      return {
        label: m.toLocaleString(undefined, { month: "short" }),
        income: txs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
        expense: txs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
        current: m.getTime() === month.getTime(),
      };
    });
  }, [data.transactions, month]);
  const trendMax = Math.max(1, ...trend.flatMap((t) => [t.income, t.expense]));

  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : null;

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }} className="bg-background">
        <ScreenHeader title="Analytics" />

        <View className="px-6 pt-4 flex-row items-center justify-between">
          <TouchableOpacity onPress={() => setMonth(addMonths(month, -1))} accessibilityLabel="Previous month" className="p-2">
            <IconSymbol name="chevron.left" size={26} color={colors.foreground} />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-foreground">
            {month.toLocaleString(undefined, { month: "long", year: "numeric" })}
          </Text>
          <TouchableOpacity
            onPress={() => !atCurrent && setMonth(addMonths(month, 1))}
            accessibilityLabel="Next month"
            disabled={atCurrent}
            className="p-2"
            style={{ opacity: atCurrent ? 0.3 : 1 }}
          >
            <IconSymbol name="chevron.right" size={26} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        <View className="px-6 py-3 gap-3">
          <View className="flex-row gap-3">
            <Stat label="Spent" value={money(expense)} tone="text-error" />
            <Stat label="Earned" value={money(income)} tone="text-success" />
          </View>
          <View className="flex-row gap-3">
            <Stat label="Per day" value={money(Math.round(expense / Math.max(days, 1)))} tone="text-foreground" />
            <Stat
              label="Saved"
              value={savingsRate === null ? "—" : `${savingsRate}%`}
              tone={savingsRate !== null && savingsRate < 0 ? "text-error" : "text-foreground"}
            />
          </View>
        </View>

        <View className="px-6 pt-3">
          <SectionTitle>Last 6 months</SectionTitle>
          <View className="bg-surface border border-border rounded-xl p-4">
            <View className="flex-row items-end justify-between" style={{ height: 130 }}>
              {trend.map((t) => (
                <View key={t.label} className="flex-1 items-center justify-end">
                  <View className="flex-row items-end gap-1" style={{ height: 110 }}>
                    <View className="w-3 rounded-t bg-success" style={{ height: Math.max(2, (t.income / trendMax) * 110) }} />
                    <View className="w-3 rounded-t bg-error" style={{ height: Math.max(2, (t.expense / trendMax) * 110) }} />
                  </View>
                  <Text className={`text-xs mt-1 ${t.current ? "text-foreground font-bold" : "text-muted"}`}>{t.label}</Text>
                </View>
              ))}
            </View>
            <View className="flex-row gap-4 mt-3 justify-center">
              <Legend color={colors.success} label="Income" />
              <Legend color={colors.error} label="Spending" />
            </View>
          </View>
        </View>

        <View className="px-6 pt-5">
          <SectionTitle>Spending by category</SectionTitle>
          {byCategory.length === 0 ? (
            <EmptyState message="No spending recorded this month." />
          ) : (
            <View className="gap-3">
              {byCategory.map((c) => {
                const pct = expense > 0 ? (c.amount / expense) * 100 : 0;
                return (
                  <View key={c.name} className="bg-surface border border-border rounded-xl p-4">
                    <View className="flex-row justify-between items-center mb-2">
                      <View className="flex-row items-center gap-2 flex-1">
                        <View className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                        <Text className="text-foreground font-medium">{c.name}</Text>
                        <Text className="text-xs text-muted">×{c.count}</Text>
                      </View>
                      <Text className="text-foreground font-semibold">{money(c.amount)}</Text>
                    </View>
                    <View className="w-full bg-background rounded-full h-2 overflow-hidden">
                      <View className="h-full rounded-full" style={{ backgroundColor: c.color, width: `${pct}%` }} />
                    </View>
                    <Text className="text-xs text-muted mt-1">{pct.toFixed(1)}% of spending</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <View className="flex-1 bg-surface border border-border rounded-xl p-4">
      <Text className="text-xs text-muted mb-1">{label}</Text>
      <Text className={`text-xl font-bold ${tone}`} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }} />
      <Text className="text-xs text-muted">{label}</Text>
    </View>
  );
}
