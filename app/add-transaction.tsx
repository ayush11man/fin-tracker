import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, TouchableOpacity, ScrollView, Text, TextInput, View } from "react-native";

import { Chip, SectionTitle } from "@/components/finance-ui";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { confirmAction } from "@/lib/dialogs";
import { type TxType, parseAmount, useFinance } from "@/lib/finance-store";
import { cn } from "@/lib/utils";

const CURRENCY_SYMBOL: Record<string, string> = { INR: "₹", USD: "$", EUR: "€", GBP: "£" };

function toDateInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "2026-12-08" → local-noon Date (noon avoids timezone edge cases flipping the day). */
function fromDateInput(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return Number.isNaN(d.getTime()) || d.getMonth() !== Number(m[2]) - 1 ? null : d;
}

export default function AddTransactionScreen() {
  const router = useRouter();
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, ready, addTransaction, updateTransaction, deleteTransaction } = useFinance();
  const existing = id ? data.transactions.find((t) => t.id === id) : undefined;
  const isEdit = Boolean(existing);

  const [type, setType] = useState<TxType>("expense");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [accountId, setAccountId] = useState<string | undefined>();
  const [toAccountId, setToAccountId] = useState<string | undefined>();
  const [description, setDescription] = useState("");
  const [dateText, setDateText] = useState(toDateInput(new Date()));
  const [error, setError] = useState<string | null>(null);
  const [initialised, setInitialised] = useState(false);

  // Fill the form once data has loaded (from the transaction being edited, or sensible defaults).
  useEffect(() => {
    if (!ready || initialised) return;
    if (existing) {
      setType(existing.type);
      setAmount((existing.amount / 100).toString());
      setCategoryId(existing.categoryId);
      setAccountId(existing.accountId);
      setToAccountId(existing.toAccountId);
      setDescription(existing.description ?? "");
      setDateText(toDateInput(new Date(existing.date)));
    } else {
      setAccountId(data.accounts[0]?.id);
    }
    setInitialised(true);
  }, [ready, initialised, existing, data.accounts]);

  const categories = useMemo(
    () => (type === "transfer" ? [] : data.categories.filter((c) => c.type === type)),
    [data.categories, type],
  );

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  const save = () => {
    const minor = parseAmount(amount);
    if (!minor) return setError("Enter an amount greater than zero.");
    if (!accountId || !data.accounts.some((a) => a.id === accountId)) return setError("Choose an account.");
    if (type === "transfer") {
      if (!toAccountId) return setError("Choose the account the money goes to.");
      if (toAccountId === accountId) return setError("Pick two different accounts.");
    } else if (!categoryId || !categories.some((c) => c.id === categoryId)) {
      return setError("Choose a category.");
    }
    const date = fromDateInput(dateText);
    if (!date) return setError("Use the date format YYYY-MM-DD.");

    const tx = {
      type,
      amount: minor,
      accountId,
      toAccountId: type === "transfer" ? toAccountId : undefined,
      categoryId: type === "transfer" ? undefined : categoryId,
      description: description.trim() || undefined,
      date: date.toISOString(),
    };
    if (existing) updateTransaction(existing.id, tx);
    else addTransaction(tx);
    goBack();
  };

  const remove = async () => {
    if (!existing) return;
    if (await confirmAction("Delete transaction?", "This can't be undone.")) {
      deleteTransaction(existing.id);
      goBack();
    }
  };

  const symbol = CURRENCY_SYMBOL[data.settings.currency] ?? data.settings.currency;

  if (ready && id && !existing) {
    return (
      <ScreenContainer className="p-6 items-center justify-center">
        <Text className="text-muted mb-4">That transaction doesn&apos;t exist any more.</Text>
        <TouchableOpacity onPress={() => router.replace("/")} className="bg-primary px-6 py-2.5 rounded-full">
          <Text className="text-white font-semibold">Go home</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View className="bg-primary px-4 pt-4 pb-4 flex-row items-center">
          <TouchableOpacity onPress={goBack} accessibilityLabel="Close" className="p-2 mr-2">
            <IconSymbol name="xmark" size={24} color="#fff" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-white flex-1">{isEdit ? "Edit transaction" : "Add transaction"}</Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled" className="bg-background">
          <View className="px-6 py-5 gap-5">
            <View className="flex-row bg-surface border border-border rounded-xl p-1">
              {(["expense", "income", "transfer"] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => {
                    setType(t);
                    setCategoryId(undefined);
                    setError(null);
                  }}
                  className={cn("flex-1 py-2.5 rounded-lg", type === t && "bg-primary")}
                >
                  <Text className={cn("text-center font-semibold capitalize", type === t ? "text-white" : "text-foreground")}>
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View>
              <SectionTitle>Amount</SectionTitle>
              <View className="flex-row items-center bg-surface border border-border rounded-xl px-4">
                <Text className="text-foreground text-2xl font-semibold">{symbol}</Text>
                <TextInput
                  placeholder="0"
                  placeholderTextColor={colors.muted}
                  value={amount}
                  onChangeText={(t) => {
                    setAmount(t);
                    setError(null);
                  }}
                  keyboardType="decimal-pad"
                  autoFocus={!isEdit}
                  className="flex-1 px-2 py-3 text-foreground text-2xl font-semibold"
                />
              </View>
            </View>

            {type !== "transfer" && (
              <View>
                <SectionTitle>Category</SectionTitle>
                <View className="flex-row flex-wrap gap-2">
                  {categories.map((c) => (
                    <Chip
                      key={c.id}
                      label={c.name}
                      color={c.color}
                      active={categoryId === c.id}
                      onPress={() => {
                        setCategoryId(c.id);
                        setError(null);
                      }}
                    />
                  ))}
                  {categories.length === 0 && (
                    <Text className="text-muted text-sm">No {type} categories. Add one in Settings.</Text>
                  )}
                </View>
              </View>
            )}

            <View>
              <SectionTitle>{type === "transfer" ? "From account" : "Account"}</SectionTitle>
              <View className="flex-row flex-wrap gap-2">
                {data.accounts.map((a) => (
                  <Chip key={a.id} label={a.name} active={accountId === a.id} onPress={() => setAccountId(a.id)} />
                ))}
              </View>
              {data.accounts.length === 0 && (
                <Text className="text-muted text-sm">You have no accounts. Add one in the Accounts tab first.</Text>
              )}
            </View>

            {type === "transfer" && (
              <View>
                <SectionTitle>To account</SectionTitle>
                <View className="flex-row flex-wrap gap-2">
                  {data.accounts
                    .filter((a) => a.id !== accountId)
                    .map((a) => (
                      <Chip key={a.id} label={a.name} active={toAccountId === a.id} onPress={() => setToAccountId(a.id)} />
                    ))}
                </View>
              </View>
            )}

            <View>
              <SectionTitle>Date</SectionTitle>
              <View className="flex-row gap-2 mb-2">
                <Chip label="Today" active={dateText === toDateInput(new Date())} onPress={() => setDateText(toDateInput(new Date()))} />
                <Chip
                  label="Yesterday"
                  active={dateText === toDateInput(new Date(Date.now() - 864e5))}
                  onPress={() => setDateText(toDateInput(new Date(Date.now() - 864e5)))}
                />
              </View>
              <TextInput
                value={dateText}
                onChangeText={setDateText}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.muted}
                maxLength={10}
                className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
              />
            </View>

            <View>
              <SectionTitle>Note (optional)</SectionTitle>
              <TextInput
                placeholder="e.g. Lunch with friends"
                placeholderTextColor={colors.muted}
                value={description}
                onChangeText={setDescription}
                maxLength={120}
                className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
              />
            </View>

            {error && <Text className="text-error font-medium">{error}</Text>}

            <TouchableOpacity onPress={save} className="bg-primary rounded-xl py-4 items-center">
              <Text className="text-white font-semibold text-base">{isEdit ? "Save changes" : "Save transaction"}</Text>
            </TouchableOpacity>
            {isEdit && (
              <TouchableOpacity onPress={remove} className="border border-error rounded-xl py-4 items-center">
                <Text className="text-error font-semibold text-base">Delete transaction</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
