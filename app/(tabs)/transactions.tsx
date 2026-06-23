import { ScrollView, Text, View, TouchableOpacity, FlatList, TextInput } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useTransactions, useCategories, formatCurrency } from "@/hooks/use-finance-data";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";
import { useState } from "react";

export default function TransactionsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { data: transactions = [], isLoading } = useTransactions(100);
  const { data: categories = [] } = useCategories();
  const [searchText, setSearchText] = useState("");
  const [filterType, setFilterType] = useState<"all" | "income" | "expense" | "transfer">("all");

  const getCategoryInfo = (categoryId: number) => {
    return categories.find((c) => c.id === categoryId);
  };

  const filteredTransactions = transactions.filter((tx) => {
    const matchesType = filterType === "all" || tx.type === filterType;
    const matchesSearch =
      searchText === "" ||
      tx.description?.toLowerCase().includes(searchText.toLowerCase()) ||
      getCategoryInfo(tx.categoryId)?.name.toLowerCase().includes(searchText.toLowerCase());
    return matchesType && matchesSearch;
  });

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

  const groupedTransactions = filteredTransactions.reduce(
    (acc, tx) => {
      const date = new Date(tx.date).toLocaleDateString();
      if (!acc[date]) acc[date] = [];
      acc[date].push(tx);
      return acc;
    },
    {} as Record<string, typeof transactions>
  );

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 pt-6 pb-4">
          <Text className="text-2xl font-bold text-white">Transactions</Text>
        </View>

        {/* Search Bar */}
        <View className="px-6 py-4 gap-3">
          <TextInput
            placeholder="Search transactions..."
            placeholderTextColor={colors.muted}
            value={searchText}
            onChangeText={setSearchText}
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
          />

          {/* Filter Buttons */}
          <View className="flex-row gap-2">
            {(["all", "income", "expense", "transfer"] as const).map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => setFilterType(type)}
                className={cn(
                  "px-4 py-2 rounded-full",
                  filterType === type ? "bg-primary" : "bg-surface border border-border"
                )}
              >
                <Text
                  className={cn(
                    "text-sm font-medium capitalize",
                    filterType === type ? "text-white" : "text-foreground"
                  )}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Transactions List */}
        <View className="px-6 py-4 flex-1">
          {isLoading ? (
            <Text className="text-muted text-center py-8">Loading...</Text>
          ) : filteredTransactions.length === 0 ? (
            <View className="items-center py-8">
              <Text className="text-muted text-center mb-4">No transactions found</Text>
              <TouchableOpacity
                onPress={() => router.push("../add-transaction")}
                className="bg-primary px-6 py-2 rounded-full"
              >
                <Text className="text-white font-semibold text-sm">Add Transaction</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              scrollEnabled={false}
              data={Object.entries(groupedTransactions)}
              keyExtractor={([date]) => date}
              renderItem={({ item: [date, dayTransactions] }) => (
                <View key={date} className="mb-4">
                  <Text className="text-xs font-semibold text-muted uppercase mb-2">{date}</Text>
                  {dayTransactions.map((tx) => {
                    const category = getCategoryInfo(tx.categoryId);
                    const isExpense = tx.type === "expense";

                    return (
                      <TouchableOpacity
                        key={tx.id}
                        onPress={() => router.push(`../transaction-detail?id=${tx.id}`)}
                        className="flex-row items-center justify-between py-3 border-b border-border"
                      >
                        <View className="flex-row items-center gap-3 flex-1">
                          <View
                            className="w-10 h-10 rounded-full items-center justify-center"
                            style={{ backgroundColor: category?.color || "#999999" }}
                          >
                            <Text className="text-white font-bold text-lg">
                              {getTransactionIcon(tx.type)}
                            </Text>
                          </View>
                          <View className="flex-1">
                            <Text className="text-foreground font-medium">
                              {category?.name || "Unknown"}
                            </Text>
                            <Text className="text-xs text-muted">
                              {tx.description || new Date(tx.date).toLocaleTimeString()}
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
                          {formatCurrency(tx.amount)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            />
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
