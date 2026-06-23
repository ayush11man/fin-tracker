import { ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useTransactions, useCategories, calculateSpendingByCategory, formatCurrency } from "@/hooks/use-finance-data";
import { useColors } from "@/hooks/use-colors";

export default function AnalyticsScreen() {
  const colors = useColors();
  const { data: transactions = [] } = useTransactions(100);
  const { data: categories = [] } = useCategories();

  const spendingByCategory = calculateSpendingByCategory(transactions, categories);
  const totalSpending = spendingByCategory.reduce((sum, cat) => sum + cat.amount, 0);

  // Calculate this month's spending
  const now = new Date();
  const thisMonthTransactions = transactions.filter((tx) => {
    const date = new Date(tx.date);
    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear() &&
      tx.type === "expense"
    );
  });
  const thisMonthSpending = thisMonthTransactions.reduce((sum, tx) => sum + tx.amount, 0);

  // Calculate average daily spending
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const avgDailySpending = thisMonthSpending / daysInMonth;

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 pt-6 pb-4">
          <Text className="text-2xl font-bold text-white">Analytics</Text>
        </View>

        {/* Summary Cards */}
        <View className="px-6 py-4 gap-3">
          <View className="bg-surface border border-border rounded-lg p-4">
            <Text className="text-xs text-muted mb-1">This Month</Text>
            <Text className="text-3xl font-bold text-error">
              {formatCurrency(thisMonthSpending)}
            </Text>
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1 bg-surface border border-border rounded-lg p-4">
              <Text className="text-xs text-muted mb-1">Daily Average</Text>
              <Text className="text-xl font-bold text-primary">
                {formatCurrency(avgDailySpending)}
              </Text>
            </View>
            <View className="flex-1 bg-surface border border-border rounded-lg p-4">
              <Text className="text-xs text-muted mb-1">Categories</Text>
              <Text className="text-xl font-bold text-foreground">
                {spendingByCategory.length}
              </Text>
            </View>
          </View>
        </View>

        {/* Spending by Category */}
        <View className="px-6 py-4">
          <Text className="text-lg font-semibold text-foreground mb-3">Spending by Category</Text>

          {spendingByCategory.length === 0 ? (
            <View className="bg-surface border border-border rounded-lg p-6 items-center">
              <Text className="text-muted text-center">No spending data yet</Text>
            </View>
          ) : (
            <View className="gap-3">
              {spendingByCategory
                .sort((a, b) => b.amount - a.amount)
                .map((category, index) => {
                  const percentage = totalSpending > 0 ? (category.amount / totalSpending) * 100 : 0;

                  return (
                    <View key={index} className="bg-surface border border-border rounded-lg p-4">
                      <View className="flex-row justify-between items-center mb-2">
                        <View className="flex-row items-center gap-2 flex-1">
                          <View
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: category.color }}
                          />
                          <Text className="text-foreground font-medium flex-1">{category.name}</Text>
                        </View>
                        <Text className="text-foreground font-semibold">
                          {formatCurrency(category.amount)}
                        </Text>
                      </View>

                      {/* Progress Bar */}
                      <View className="w-full bg-background rounded-full h-2 overflow-hidden">
                        <View
                          className="h-full rounded-full"
                          style={{
                            backgroundColor: category.color,
                            width: `${percentage}%`,
                          }}
                        />
                      </View>

                      <Text className="text-xs text-muted mt-1">{percentage.toFixed(1)}%</Text>
                    </View>
                  );
                })}
            </View>
          )}
        </View>

        {/* Total Spending */}
        {spendingByCategory.length > 0 && (
          <View className="px-6 py-4 border-t border-border">
            <View className="flex-row justify-between items-center">
              <Text className="text-foreground font-semibold">Total Spending</Text>
              <Text className="text-2xl font-bold text-error">{formatCurrency(totalSpending)}</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
