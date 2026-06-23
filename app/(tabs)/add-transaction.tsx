import { ScrollView, Text, View, TouchableOpacity, TextInput } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAccounts, useCategories, useCreateTransaction } from "@/hooks/use-finance-data";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";

export default function AddTransactionScreen() {
  const router = useRouter();
  const colors = useColors();
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const createTransactionMutation = useCreateTransaction();

  const [formData, setFormData] = useState({
    type: "expense" as "income" | "expense" | "transfer",
    amount: "",
    accountId: accounts[0]?.id || 0,
    categoryId: categories.find((c) => c.type === "expense")?.id || 0,
    description: "",
    date: new Date(),
    toAccountId: undefined as number | undefined,
  });

  const handleCreateTransaction = async () => {
    if (!formData.amount || !formData.accountId || !formData.categoryId) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      await createTransactionMutation.mutateAsync({
        ...formData,
        amount: Math.round(parseFloat(formData.amount) * 100),
      });
      router.back();
    } catch (error) {
      alert("Failed to create transaction");
    }
  };

  const expenseCategories = categories.filter((c) => c.type === "expense");
  const incomeCategories = categories.filter((c) => c.type === "income");
  const transferCategories = categories.filter((c) => c.type === "transfer");

  const currentCategories =
    formData.type === "expense"
      ? expenseCategories
      : formData.type === "income"
        ? incomeCategories
        : transferCategories;

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 pt-6 pb-4">
          <Text className="text-2xl font-bold text-white">Add Transaction</Text>
        </View>

        {/* Form */}
        <View className="px-6 py-4 gap-4">
          {/* Transaction Type */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">Type</Text>
            <View className="flex-row gap-2">
              {(["expense", "income", "transfer"] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() =>
                    setFormData({
                      ...formData,
                      type,
                      categoryId: categories.find((c) => c.type === type)?.id || 0,
                    })
                  }
                  className={`flex-1 px-4 py-3 rounded-lg ${
                    formData.type === type ? "bg-primary" : "bg-surface border border-border"
                  }`}
                >
                  <Text
                    className={`text-center font-semibold capitalize ${
                      formData.type === type ? "text-white" : "text-foreground"
                    }`}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Amount */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-1">Amount</Text>
            <View className="flex-row items-center bg-surface border border-border rounded-lg px-4">
              <Text className="text-foreground text-lg font-semibold">$</Text>
              <TextInput
                placeholder="0.00"
                placeholderTextColor={colors.muted}
                value={formData.amount}
                onChangeText={(text) => setFormData({ ...formData, amount: text })}
                keyboardType="decimal-pad"
                className="flex-1 px-2 py-3 text-foreground text-lg"
              />
            </View>
          </View>

          {/* Category */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">Category</Text>
            <View className="flex-row flex-wrap gap-2">
              {currentCategories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  onPress={() => setFormData({ ...formData, categoryId: category.id })}
                  className={`px-4 py-2 rounded-full ${
                    formData.categoryId === category.id
                      ? "bg-primary"
                      : "bg-surface border border-border"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      formData.categoryId === category.id ? "text-white" : "text-foreground"
                    }`}
                  >
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Account */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">From Account</Text>
            <View className="bg-surface border border-border rounded-lg overflow-hidden">
              {accounts.map((account, index) => (
                <TouchableOpacity
                  key={account.id}
                  onPress={() => setFormData({ ...formData, accountId: account.id })}
                  className={`px-4 py-3 ${
                    index !== accounts.length - 1 ? "border-b border-border" : ""
                  } ${formData.accountId === account.id ? "bg-primary bg-opacity-10" : ""}`}
                >
                  <Text
                    className={`font-medium ${
                      formData.accountId === account.id ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {account.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* To Account (for transfers) */}
          {formData.type === "transfer" && (
            <View>
              <Text className="text-sm font-semibold text-foreground mb-2">To Account</Text>
              <View className="bg-surface border border-border rounded-lg overflow-hidden">
                {accounts
                  .filter((a) => a.id !== formData.accountId)
                  .map((account, index) => (
                    <TouchableOpacity
                      key={account.id}
                      onPress={() => setFormData({ ...formData, toAccountId: account.id })}
                      className={`px-4 py-3 ${
                        index !== accounts.length - 2 ? "border-b border-border" : ""
                      } ${formData.toAccountId === account.id ? "bg-primary bg-opacity-10" : ""}`}
                    >
                      <Text
                        className={`font-medium ${
                          formData.toAccountId === account.id ? "text-primary" : "text-foreground"
                        }`}
                      >
                        {account.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
              </View>
            </View>
          )}

          {/* Description */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-1">Description (Optional)</Text>
            <TextInput
              placeholder="Add notes..."
              placeholderTextColor={colors.muted}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Action Buttons */}
        <View className="px-6 py-6 gap-3">
          <TouchableOpacity
            onPress={handleCreateTransaction}
            disabled={createTransactionMutation.isPending}
            className="bg-primary rounded-lg py-4 items-center"
          >
            <Text className="text-white font-semibold text-base">
              {createTransactionMutation.isPending ? "Saving..." : "Save Transaction"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-surface border border-border rounded-lg py-4 items-center"
          >
            <Text className="text-foreground font-semibold text-base">Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
