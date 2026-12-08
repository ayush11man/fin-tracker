import "@/global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useColorScheme as useSystemColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

import "@/lib/_core/nativewind-pressable";
import { FinanceProvider, useFinance } from "@/lib/finance-store";
import { ThemeProvider, useThemeContext } from "@/lib/theme-provider";

export const unstable_settings = {
  anchor: "(tabs)",
};

/** Applies the theme chosen in Settings (or follows the system). */
function ThemeSync() {
  const { data, ready } = useFinance();
  const { setColorScheme } = useThemeContext();
  const system = useSystemColorScheme() ?? "light";
  const pref = data.settings.theme;

  useEffect(() => {
    if (!ready) return;
    setColorScheme(pref === "system" ? system : pref);
  }, [pref, system, ready, setColorScheme]);

  return null;
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <FinanceProvider>
            <ThemeSync />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="add-transaction" options={{ presentation: "modal" }} />
              <Stack.Screen name="account" />
            </Stack>
            <StatusBar style="auto" />
          </FinanceProvider>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
