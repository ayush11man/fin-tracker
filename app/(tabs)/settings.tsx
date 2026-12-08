import { useState } from "react";
import { Platform, TouchableOpacity, ScrollView, Share, Text, TextInput, View } from "react-native";

import { Chip, ScreenHeader, SectionTitle } from "@/components/finance-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { confirmAction, notify } from "@/lib/dialogs";
import {
  CATEGORY_COLORS,
  CURRENCIES,
  type CategoryType,
  type FinanceData,
  type ThemePref,
  parseFinanceData,
  sortByDateDesc,
  useFinance,
} from "@/lib/finance-store";

function download(filename: string, text: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function toCsv(data: FinanceData) {
  const acc = (id?: string) => data.accounts.find((a) => a.id === id)?.name ?? "";
  const cat = (id?: string) => data.categories.find((c) => c.id === id)?.name ?? "";
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const rows = sortByDateDesc(data.transactions).map((t) =>
    [t.date.slice(0, 10), t.type, (t.amount / 100).toFixed(2), cat(t.categoryId), acc(t.accountId), acc(t.toAccountId), t.description ?? ""]
      .map(esc)
      .join(","),
  );
  return ["date,type,amount,category,account,to_account,note", ...rows].join("\n");
}

function pickJsonFile(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      file.text().then(resolve, () => resolve(null));
    };
    input.click();
  });
}

export default function SettingsScreen() {
  const colors = useColors();
  const { data, updateSettings, addCategory, deleteCategory, replaceAll, resetAll } = useFinance();
  const [catName, setCatName] = useState("");
  const [catType, setCatType] = useState<CategoryType>("expense");
  const [catColor, setCatColor] = useState(CATEGORY_COLORS[0]);
  const isWeb = Platform.OS === "web";
  const stamp = new Date().toISOString().slice(0, 10);

  const exportJson = async () => {
    const json = JSON.stringify(data, null, 2);
    if (isWeb) download(`fin-tracker-backup-${stamp}.json`, json, "application/json");
    else await Share.share({ message: json, title: "Fin Tracker backup" });
  };

  const exportCsv = async () => {
    const csv = toCsv(data);
    if (isWeb) download(`fin-tracker-transactions-${stamp}.csv`, csv, "text/csv");
    else await Share.share({ message: csv, title: "Fin Tracker transactions" });
  };

  const importJson = async () => {
    const text = await pickJsonFile();
    if (!text) return;
    let parsed: FinanceData | null = null;
    try {
      parsed = parseFinanceData(JSON.parse(text));
    } catch {
      parsed = null;
    }
    if (!parsed) return notify("Couldn't import", "That file isn't a Fin Tracker backup.");
    const ok = await confirmAction(
      "Replace all data?",
      `This replaces everything on this device with the backup (${parsed.transactions.length} transactions, ${parsed.accounts.length} accounts).`,
      "Replace",
    );
    if (ok) {
      replaceAll(parsed);
      notify("Backup restored");
    }
  };

  const reset = async () => {
    const ok = await confirmAction(
      "Erase all data?",
      "Every transaction, account and category on this device will be deleted. Export a backup first if you might want it back.",
      "Erase",
    );
    if (ok) resetAll();
  };

  const createCategory = () => {
    const name = catName.trim();
    if (!name) return;
    if (data.categories.some((c) => c.type === catType && c.name.toLowerCase() === name.toLowerCase())) {
      return notify("That category already exists");
    }
    addCategory({ name, type: catType, color: catColor });
    setCatName("");
  };

  const removeCategory = async (id: string, name: string) => {
    const used = data.transactions.filter((t) => t.categoryId === id).length;
    const ok = await confirmAction(
      `Delete "${name}"?`,
      used ? `${used} transaction${used === 1 ? "" : "s"} will show as Uncategorised.` : "No transactions use it.",
    );
    if (ok) deleteCategory(id);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }} className="bg-background" keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Settings" />

        <View className="px-6 py-4 gap-6">
          <View>
            <SectionTitle>Currency</SectionTitle>
            <View className="flex-row flex-wrap gap-2">
              {CURRENCIES.map((c) => (
                <Chip key={c.code} label={c.label} active={data.settings.currency === c.code} onPress={() => updateSettings({ currency: c.code })} />
              ))}
            </View>
            <Text className="text-xs text-muted mt-2">Only changes how amounts are shown. Nothing is converted.</Text>
          </View>

          <View>
            <SectionTitle>Theme</SectionTitle>
            <View className="flex-row gap-2">
              {(["system", "light", "dark"] as ThemePref[]).map((t) => (
                <Chip key={t} label={t[0].toUpperCase() + t.slice(1)} active={data.settings.theme === t} onPress={() => updateSettings({ theme: t })} />
              ))}
            </View>
          </View>

          <View>
            <SectionTitle>Categories</SectionTitle>
            {(["expense", "income"] as const).map((type) => (
              <View key={type} className="mb-3">
                <Text className="text-sm text-foreground font-medium mb-2 capitalize">{type}</Text>
                <View className="flex-row flex-wrap gap-2">
                  {data.categories
                    .filter((c) => c.type === type)
                    .map((c) => (
                      <TouchableOpacity
                        key={c.id}
                        onPress={() => removeCategory(c.id, c.name)}
                        accessibilityLabel={`Delete category ${c.name}`}
                        className="flex-row items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border"
                      >
                        <View className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                        <Text className="text-sm text-foreground">{c.name}</Text>
                        <Text className="text-sm text-muted">×</Text>
                      </TouchableOpacity>
                    ))}
                </View>
              </View>
            ))}
            <View className="bg-surface border border-border rounded-xl p-4 gap-3">
              <Text className="text-foreground font-semibold">Add a category</Text>
              <View className="flex-row gap-2">
                <Chip label="Expense" active={catType === "expense"} onPress={() => setCatType("expense")} />
                <Chip label="Income" active={catType === "income"} onPress={() => setCatType("income")} />
              </View>
              <TextInput
                placeholder="Name, e.g. Rent"
                placeholderTextColor={colors.muted}
                value={catName}
                onChangeText={setCatName}
                onSubmitEditing={createCategory}
                maxLength={30}
                className="bg-background border border-border rounded-xl px-4 py-3 text-foreground"
              />
              <View className="flex-row flex-wrap gap-2">
                {CATEGORY_COLORS.map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setCatColor(c)}
                    accessibilityLabel={`Colour ${c}`}
                    className="w-8 h-8 rounded-full"
                    style={{ backgroundColor: c, borderWidth: catColor === c ? 3 : 0, borderColor: colors.foreground }}
                  />
                ))}
              </View>
              <TouchableOpacity onPress={createCategory} className="bg-primary rounded-xl py-3 items-center" style={{ opacity: catName.trim() ? 1 : 0.5 }}>
                <Text className="text-white font-semibold">Add</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View>
            <SectionTitle>Your data</SectionTitle>
            <Text className="text-xs text-muted mb-3">
              Everything is saved only in this browser on this device. Download a backup now and then. Clearing your browser data erases it.
            </Text>
            <View className="bg-surface border border-border rounded-xl overflow-hidden">
              <Row title="Download backup" subtitle="JSON file you can restore later" onPress={exportJson} />
              <Row title="Export transactions" subtitle="CSV for Excel / Google Sheets" onPress={exportCsv} />
              {isWeb && <Row title="Restore from backup" subtitle="Replaces the data on this device" onPress={importJson} />}
              <Row title="Erase all data" subtitle="Start fresh" onPress={reset} danger last />
            </View>
          </View>

          <Text className="text-xs text-muted text-center">Fin Tracker 1.1.0</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function Row({ title, subtitle, onPress, danger, last }: { title: string; subtitle: string; onPress: () => void; danger?: boolean; last?: boolean }) {
  return (
    <TouchableOpacity onPress={onPress} className={`px-4 py-3 ${last ? "" : "border-b border-border"}`}>
      <Text className={`font-medium ${danger ? "text-error" : "text-foreground"}`}>{title}</Text>
      <Text className="text-sm text-muted mt-0.5">{subtitle}</Text>
    </TouchableOpacity>
  );
}
