import { ScrollView, Text, View, TouchableOpacity, FlatList, TextInput } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAccounts, useCreateAccount, formatCurrency } from "@/hooks/use-finance-data";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";

export default function AccountsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { data: accounts = [], isLoading } = useAccounts();
  const createAccountMutation = useCreateAccount();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", type: "Checking" });

  const handleCreateAccount = async () => {
    if (formData.name.trim()) {
      await createAccountMutation.mutateAsync({
        name: formData.name,
        type: formData.type,
        currency: "USD",
      });
      setFormData({ name: "", type: "Checking" });
      setShowForm(false);
    }
  };

  const accountTypes = ["Checking", "Savings", "Credit Card", "Investment", "Cash"];

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 pt-6 pb-4">
          <Text className="text-2xl font-bold text-white">Accounts</Text>
          <Text className="text-sm text-white opacity-80 mt-1">
            {accounts.length} account{accounts.length !== 1 ? "s" : ""}
          </Text>
        </View>

        {/* Accounts List */}
        <View className="px-6 py-4 flex-1">
          {isLoading ? (
            <Text className="text-muted text-center py-8">Loading...</Text>
          ) : accounts.length === 0 ? (
            <View className="items-center py-8">
              <Text className="text-muted text-center mb-4">No accounts yet</Text>
              <TouchableOpacity
                onPress={() => setShowForm(true)}
                className="bg-primary px-6 py-2 rounded-full"
              >
                <Text className="text-white font-semibold text-sm">Create Account</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              scrollEnabled={false}
              data={accounts}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => router.push(`../account-detail?id=${item.id}`)}
                  className="bg-surface border border-border rounded-lg p-4 mb-3"
                >
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <Text className="text-foreground font-semibold text-base">
                        {item.name}
                      </Text>
                      <Text className="text-xs text-muted mt-1">{item.type}</Text>
                    </View>
                    <Text className="text-primary font-bold text-lg">
                      {formatCurrency(item.balance, item.currency)}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          )}
        </View>

        {/* Add Account Button */}
        {!showForm && (
          <View className="px-6 py-4">
            <TouchableOpacity
              onPress={() => setShowForm(true)}
              className="bg-primary rounded-lg py-4 items-center"
            >
              <Text className="text-white font-semibold text-base">+ Add Account</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Add Account Form */}
        {showForm && (
          <View className="px-6 py-4 border-t border-border bg-surface">
            <Text className="text-lg font-semibold text-foreground mb-3">New Account</Text>

            {/* Account Name Input */}
            <View className="mb-3">
              <Text className="text-sm text-muted mb-1">Account Name</Text>
              <TextInput
                placeholder="e.g., My Checking"
                placeholderTextColor={colors.muted}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
              />
            </View>

            {/* Account Type Selector */}
            <View className="mb-4">
              <Text className="text-sm text-muted mb-2">Account Type</Text>
              <View className="flex-row flex-wrap gap-2">
                {accountTypes.map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setFormData({ ...formData, type })}
                    className={`px-4 py-2 rounded-full ${
                      formData.type === type
                        ? "bg-primary"
                        : "bg-background border border-border"
                    }`}
                  >
                    <Text
                      className={`text-sm font-medium ${
                        formData.type === type ? "text-white" : "text-foreground"
                      }`}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Action Buttons */}
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setShowForm(false)}
                className="flex-1 bg-surface border border-border rounded-lg py-3 items-center"
              >
                <Text className="text-foreground font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreateAccount}
                disabled={createAccountMutation.isPending}
                className="flex-1 bg-primary rounded-lg py-3 items-center"
              >
                <Text className="text-white font-semibold">
                  {createAccountMutation.isPending ? "Creating..." : "Create"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
