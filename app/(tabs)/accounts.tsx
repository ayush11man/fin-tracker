import { useRouter } from "expo-router";
import { useState } from "react";
import { TouchableOpacity, ScrollView, Text, TextInput, View } from "react-native";

import { Chip, ScreenHeader, SectionTitle } from "@/components/finance-ui";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { ACCOUNT_TYPES, parseAmount, useFinance, useMoney } from "@/lib/finance-store";
import { cn } from "@/lib/utils";

export default function AccountsScreen() {
  const router = useRouter();
  const colors = useColors();
  const money = useMoney();
  const { data, balances, totalBalance, addAccount } = useFinance();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState(ACCOUNT_TYPES[0]);
  const [opening, setOpening] = useState("");
  const [error, setError] = useState<string | null>(null);

  const create = () => {
    if (!name.trim()) return setError("Give the account a name.");
    let openingBalance = 0;
    if (opening.trim()) {
      const negative = opening.trim().startsWith("-");
      const parsed = parseAmount(opening.trim().replace(/^-/, ""));
      if (parsed === null && opening.trim().replace(/^-/, "") !== "0") return setError("Opening balance must be a number.");
      openingBalance = (parsed ?? 0) * (negative ? -1 : 1);
    }
    addAccount({ name: name.trim(), type, openingBalance });
    setName("");
    setOpening("");
    setType(ACCOUNT_TYPES[0]);
    setError(null);
    setShowForm(false);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }} className="bg-background" keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Accounts" subtitle={`Total ${money(totalBalance)}`} />

        <View className="px-6 py-4 gap-3">
          {data.accounts.map((a) => {
            const bal = balances[a.id] ?? 0;
            return (
              <TouchableOpacity
                key={a.id}
                onPress={() => router.push({ pathname: "/account", params: { id: a.id } })}
                className="bg-surface border border-border rounded-xl p-4 flex-row items-center"
              >
                <View className="flex-1">
                  <Text className="text-foreground font-semibold text-base">{a.name}</Text>
                  <Text className="text-xs text-muted mt-0.5">{a.type}</Text>
                </View>
                <Text className={cn("font-bold text-lg mr-1", bal < 0 ? "text-error" : "text-foreground")}>
                  {bal < 0 ? "−" : ""}
                  {money(Math.abs(bal))}
                </Text>
                <IconSymbol name="chevron.right" size={22} color={colors.muted} />
              </TouchableOpacity>
            );
          })}
          {data.accounts.length === 0 && <Text className="text-muted text-center py-6">No accounts yet.</Text>}
        </View>

        {!showForm ? (
          <View className="px-6">
            <TouchableOpacity onPress={() => setShowForm(true)} className="border border-primary border-dashed rounded-xl py-4 items-center">
              <Text className="text-primary font-semibold text-base">+ Add account</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="mx-6 p-4 rounded-xl border border-border bg-surface gap-4">
            <Text className="text-lg font-semibold text-foreground">New account</Text>
            <View>
              <SectionTitle>Name</SectionTitle>
              <TextInput
                placeholder="e.g. SBI Savings"
                placeholderTextColor={colors.muted}
                value={name}
                onChangeText={setName}
                autoFocus
                className="bg-background border border-border rounded-xl px-4 py-3 text-foreground"
              />
            </View>
            <View>
              <SectionTitle>Type</SectionTitle>
              <View className="flex-row flex-wrap gap-2">
                {ACCOUNT_TYPES.map((t) => (
                  <Chip key={t} label={t} active={type === t} onPress={() => setType(t)} />
                ))}
              </View>
            </View>
            <View>
              <SectionTitle>Current balance (optional)</SectionTitle>
              <TextInput
                placeholder="0"
                placeholderTextColor={colors.muted}
                value={opening}
                onChangeText={setOpening}
                keyboardType="numbers-and-punctuation"
                className="bg-background border border-border rounded-xl px-4 py-3 text-foreground"
              />
              <Text className="text-xs text-muted mt-1">What's in it right now. Use a minus sign for money owed.</Text>
            </View>
            {error && <Text className="text-error font-medium">{error}</Text>}
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => {
                  setShowForm(false);
                  setError(null);
                }}
                className="flex-1 bg-background border border-border rounded-xl py-3 items-center"
              >
                <Text className="text-foreground font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={create} className="flex-1 bg-primary rounded-xl py-3 items-center">
                <Text className="text-white font-semibold">Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
