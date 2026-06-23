import { ScrollView, Text, View, TouchableOpacity, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAccounts, useTransactions, useCategories, calculateTotalBalance, formatCurrency, getRecentTransactions } from "@/hooks/use-finance-data";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

export default function DashboardScreen() {
  const router = useRouter();
  const colors = useColors();
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();
  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions(10);
  const { data: categories = [] } = useCategories();

  const totalBalance = calculateTotalBalance(accounts);
  const recentTransactions = getRecentTransactions(transactions, 5);

  const getCategoryInfo = (categoryId: number) => {
    return categories.find((c) => c.id === categoryId);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "income":
        return "↓";
      case "expense":
        return "↑";
      case "transfer":
        return "↔";
      default:
        return "•";
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 pt-6 pb-8">
          <Text className="text-sm text-white opacity-80">Total Balance</Text>
          <Text className="text-4xl font-bold text-white mt-2">
            {formatCurrency(totalBalance)}
          </Text>
        </View>

        {/* Quick Stats */}
        <View className="px-6 py-4 gap-3">
          <View className="flex-row gap-3">
            <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
              <Text className="text-xs text-muted">Accounts</Text>
              <Text className="text-2xl font-bold text-foreground mt-1">
                {accounts.length}
              </Text>
            </View>
            <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
              <Text className="text-xs text-muted">This Month</Text>
              <Text className="text-2xl font-bold text-error mt-1">
                {formatCurrency(
                  transactions
                    .filter((t) => {
                      const date = new Date(t.date);
                      const now = new Date();
                      return (
                        date.getMonth() === now.getMonth() &&
                        date.getFullYear() === now.getFullYear() &&
                        t.type === "expense"
                      );
                    })
                    .reduce((sum, t) => sum + t.amount, 0)
                )}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Transactions */}
        <View className="px-6 py-4">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-semibold text-foreground">Recent Transactions</Text>
            <TouchableOpacity onPress={() => router.push("./transactions")}>
              <Text className="text-primary text-sm">View All</Text>
            </TouchableOpacity>
          </View>

          {transactionsLoading ? (
            <Text className="text-muted text-center py-4">Loading...</Text>
          ) : recentTransactions.length === 0 ? (
            <View className="bg-surface rounded-lg p-6 items-center border border-border">
              <Text className="text-muted text-center">No transactions yet</Text>
                <TouchableOpacity
                onPress={() => router.push("../add-transaction")}
                className="mt-4 bg-primary px-6 py-2 rounded-full"
              >
                <Text className="text-white font-semibold text-sm">Add Transaction</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              scrollEnabled={false}
              data={recentTransactions}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => {
                const category = getCategoryInfo(item.categoryId);
                const isExpense = item.type === "expense";

                return (
                  <TouchableOpacity
                    onPress={() => router.push(`../transaction-detail?id=${item.id}`)}
                    className="flex-row items-center justify-between py-3 border-b border-border"
                  >
                    <View className="flex-row items-center gap-3 flex-1">
                      <View
                        className="w-10 h-10 rounded-full items-center justify-center"
                        style={{ backgroundColor: category?.color || "#999999" }}
                      >
                        <Text className="text-white font-bold text-lg">
                          {getTransactionIcon(item.type)}
                        </Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-foreground font-medium">
                          {category?.name || "Unknown"}
                        </Text>
                        <Text className="text-xs text-muted">
                          {item.description || new Date(item.date).toLocaleDateString()}
                        </Text>
                      </View>
                    </View>
                    <Text
                      className={cn(
                        "font-semibold text-base",
                        isExpense ? "text-error" : "text-success"
                      )}
                    >
                      {isExpense ? "-" : "+"}
                      {formatCurrency(item.amount)}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>

        {/* Action Buttons */}
        <View className="px-6 py-6 gap-3">
          <TouchableOpacity
            onPress={() => router.push("../add-transaction")}
            className="bg-primary rounded-lg py-4 items-center"
          >
            <Text className="text-white font-semibold text-base">+ Add Transaction</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push("./accounts")}
            className="bg-surface border border-border rounded-lg py-4 items-center"
          >
            <Text className="text-foreground font-semibold text-base">Manage Accounts</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
