import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { TouchableOpacity, ScrollView, Text, TextInput, View } from "react-native";

import { EmptyState, SectionTitle, TransactionRow } from "@/components/finance-ui";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { confirmAction } from "@/lib/dialogs";
import { parseAmount, sortByDateDesc, useFinance, useMoney } from "@/lib/finance-store";

/** Account detail: balance, its transactions, rename / opening balance / delete. Opened as /account?id=… */
export default function AccountScreen() {
  const router = useRouter();
  const colors = useColors();
  const money = useMoney();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, ready, balances, updateAccount, deleteAccount } = useFinance();
  const account = data.accounts.find((a) => a.id === id);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [opening, setOpening] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (account && !editing) {
      setName(account.name);
      setOpening((account.openingBalance / 100).toString());
    }
  }, [account, editing]);

  const txs = useMemo(
    () => sortByDateDesc(data.transactions.filter((t) => t.accountId === id || t.toAccountId === id)),
    [data.transactions, id],
  );

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/accounts"));

  if (!ready) return <ScreenContainer className="p-6"><Text className="text-muted">Loading…</Text></ScreenContainer>;
  if (!account) {
    return (
      <ScreenContainer className="p-6 items-center justify-center">
        <Text className="text-muted mb-4">This account doesn&apos;t exist any more.</Text>
        <TouchableOpacity onPress={() => router.replace("/accounts")} className="bg-primary px-6 py-2.5 rounded-full">
          <Text className="text-white font-semibold">Back to accounts</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  const save = () => {
    if (!name.trim()) return setError("Name can't be empty.");
    const raw = opening.trim();
    const negative = raw.startsWith("-");
    const abs = raw.replace(/^-/, "");
    const parsed = abs === "" || abs === "0" ? 0 : parseAmount(abs);
    if (parsed === null) return setError("Opening balance must be a number.");
    updateAccount(account.id, { name: name.trim(), openingBalance: parsed * (negative ? -1 : 1) });
    setError(null);
    setEditing(false);
  };

  const remove = async () => {
    const n = txs.length;
    const ok = await confirmAction(
      `Delete ${account.name}?`,
      n > 0 ? `Its ${n} transaction${n === 1 ? "" : "s"} will be deleted too. This can't be undone.` : "This can't be undone.",
    );
    if (ok) {
      deleteAccount(account.id);
      router.replace("/accounts");
    }
  };

  const bal = balances[account.id] ?? 0;

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} className="bg-background" keyboardShouldPersistTaps="handled">
        <View className="bg-primary px-4 pt-4 pb-6">
          <TouchableOpacity onPress={goBack} accessibilityLabel="Back" className="p-2 self-start">
            <IconSymbol name="chevron.left" size={26} color="#fff" />
          </TouchableOpacity>
          <View className="px-2">
            <Text className="text-sm text-white opacity-80">{account.type}</Text>
            <Text className="text-2xl font-bold text-white">{account.name}</Text>
            <Text className="text-3xl font-bold text-white mt-2">
              {bal < 0 ? "−" : ""}
              {money(Math.abs(bal))}
            </Text>
          </View>
        </View>

        <View className="px-6 py-4">
          {editing ? (
            <View className="p-4 rounded-xl border border-border bg-surface gap-3">
              <View>
                <SectionTitle>Name</SectionTitle>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholderTextColor={colors.muted}
                  className="bg-background border border-border rounded-xl px-4 py-3 text-foreground"
                />
              </View>
              <View>
                <SectionTitle>Opening balance</SectionTitle>
                <TextInput
                  value={opening}
                  onChangeText={setOpening}
                  keyboardType="numbers-and-punctuation"
                  className="bg-background border border-border rounded-xl px-4 py-3 text-foreground"
                />
                <Text className="text-xs text-muted mt-1">
                  The balance before any transactions you&apos;ve added here.
                </Text>
              </View>
              {error && <Text className="text-error font-medium">{error}</Text>}
              <View className="flex-row gap-3">
                <TouchableOpacity onPress={() => setEditing(false)} className="flex-1 bg-background border border-border rounded-xl py-3 items-center">
                  <Text className="text-foreground font-semibold">Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={save} className="flex-1 bg-primary rounded-xl py-3 items-center">
                  <Text className="text-white font-semibold">Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setEditing(true)} className="flex-1 bg-surface border border-border rounded-xl py-3 items-center">
                <Text className="text-foreground font-semibold">Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={remove} className="flex-1 border border-error rounded-xl py-3 items-center">
                <Text className="text-error font-semibold">Delete</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View className="px-6">
          <SectionTitle>Transactions</SectionTitle>
          {txs.length === 0 ? (
            <EmptyState message="Nothing recorded in this account yet." />
          ) : (
            txs.map((t) => <TransactionRow key={t.id} tx={t} showDate />)
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
