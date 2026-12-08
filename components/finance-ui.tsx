import { TouchableOpacity, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { IconSymbol } from "@/components/ui/icon-symbol";
import { cn } from "@/lib/utils";
import { type Transaction, useFinance, useMoney } from "@/lib/finance-store";

export function ScreenHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <View className="bg-primary px-6 pt-6 pb-5 flex-row items-end justify-between">
      <View className="flex-1">
        <Text className="text-2xl font-bold text-white">{title}</Text>
        {subtitle ? <Text className="text-sm text-white opacity-80 mt-1">{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Chip({ label, active, onPress, color }: { label: string; active: boolean; onPress: () => void; color?: string }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className={cn("px-4 py-2 rounded-full flex-row items-center gap-2", active ? "bg-primary" : "bg-surface border border-border")}
    >
      {color ? <View className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} /> : null}
      <Text className={cn("text-sm font-medium", active ? "text-white" : "text-foreground")}>{label}</Text>
    </TouchableOpacity>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">{children}</Text>;
}

export function EmptyState({ message, actionLabel, onAction }: { message: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View className="items-center py-10 px-6 bg-surface border border-border rounded-xl">
      <Text className="text-muted text-center mb-4">{message}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity onPress={onAction} className="bg-primary px-6 py-2.5 rounded-full">
          <Text className="text-white font-semibold text-sm">{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const TYPE_GLYPH = { income: "↓", expense: "↑", transfer: "⇄" } as const;

/** One transaction line. Tapping opens it for editing. */
export function TransactionRow({ tx, showDate }: { tx: Transaction; showDate?: boolean }) {
  const router = useRouter();
  const money = useMoney();
  const { data } = useFinance();
  const category = data.categories.find((c) => c.id === tx.categoryId);
  const account = data.accounts.find((a) => a.id === tx.accountId);
  const toAccount = data.accounts.find((a) => a.id === tx.toAccountId);

  const title =
    tx.type === "transfer" ? "Transfer" : category?.name ?? (tx.type === "income" ? "Income" : "Uncategorised");
  const accountLine =
    tx.type === "transfer" ? `${account?.name ?? "?"} → ${toAccount?.name ?? "?"}` : account?.name ?? "Deleted account";
  const meta = [tx.description, accountLine, showDate ? new Date(tx.date).toLocaleDateString() : null]
    .filter(Boolean)
    .join(" · ");
  const color = tx.type === "transfer" ? "#64748B" : category?.color ?? "#94A3B8";
  const sign = tx.type === "income" ? "+" : tx.type === "expense" ? "−" : "";

  return (
    <TouchableOpacity
      onPress={() => router.push({ pathname: "/add-transaction", params: { id: tx.id } })}
      className="flex-row items-center justify-between py-3 border-b border-border"
    >
      <View className="flex-row items-center gap-3 flex-1 pr-3">
        <View className="w-10 h-10 rounded-full items-center justify-center" style={{ backgroundColor: color }}>
          <Text className="text-white font-bold text-base">{TYPE_GLYPH[tx.type]}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-foreground font-medium" numberOfLines={1}>{title}</Text>
          <Text className="text-xs text-muted" numberOfLines={1}>{meta}</Text>
        </View>
      </View>
      <Text
        className={cn(
          "font-semibold text-base",
          tx.type === "expense" ? "text-error" : tx.type === "income" ? "text-success" : "text-foreground",
        )}
      >
        {sign}
        {money(tx.amount)}
      </Text>
    </TouchableOpacity>
  );
}

export function AddButton({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityLabel="Add transaction"
      className="absolute right-5 bottom-5 w-14 h-14 rounded-full bg-primary items-center justify-center"
      style={{ elevation: 4, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } }}
    >
      <IconSymbol name="plus" size={30} color="#fff" />
    </TouchableOpacity>
  );
}
