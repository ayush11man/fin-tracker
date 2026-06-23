import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "expo-router";
import { trpc } from "@/lib/trpc";

export default function SettingsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      router.replace("/");
    },
  });

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-background">
        {/* Header */}
        <View className="bg-primary px-6 pt-6 pb-4">
          <Text className="text-2xl font-bold text-white">Settings</Text>
        </View>

        {/* User Info */}
        <View className="px-6 py-4">
          <View className="bg-surface border border-border rounded-lg p-4">
            <Text className="text-xs text-muted mb-1">Logged in as</Text>
            <Text className="text-foreground font-semibold">{user?.name || user?.email || "User"}</Text>
            {user?.email && (
              <Text className="text-sm text-muted mt-1">{user.email}</Text>
            )}
          </View>
        </View>

        {/* Settings Sections */}
        <View className="px-6 py-4 gap-4">
          {/* App Settings */}
          <View>
            <Text className="text-sm font-semibold text-muted uppercase mb-2">App Settings</Text>
            <View className="bg-surface border border-border rounded-lg overflow-hidden">
              <TouchableOpacity className="px-4 py-3 border-b border-border">
                <Text className="text-foreground font-medium">Currency</Text>
                <Text className="text-sm text-muted mt-1">USD</Text>
              </TouchableOpacity>
              <TouchableOpacity className="px-4 py-3 border-b border-border">
                <Text className="text-foreground font-medium">Theme</Text>
                <Text className="text-sm text-muted mt-1">System</Text>
              </TouchableOpacity>
              <TouchableOpacity className="px-4 py-3">
                <Text className="text-foreground font-medium">Notifications</Text>
                <Text className="text-sm text-muted mt-1">Enabled</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Data Management */}
          <View>
            <Text className="text-sm font-semibold text-muted uppercase mb-2">Data</Text>
            <View className="bg-surface border border-border rounded-lg overflow-hidden">
              <TouchableOpacity className="px-4 py-3 border-b border-border">
                <Text className="text-foreground font-medium">Export Data</Text>
                <Text className="text-sm text-muted mt-1">Download your transactions</Text>
              </TouchableOpacity>
              <TouchableOpacity className="px-4 py-3">
                <Text className="text-foreground font-medium">Clear Data</Text>
                <Text className="text-sm text-muted mt-1">Remove all transactions</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* About */}
          <View>
            <Text className="text-sm font-semibold text-muted uppercase mb-2">About</Text>
            <View className="bg-surface border border-border rounded-lg overflow-hidden">
              <View className="px-4 py-3 border-b border-border">
                <Text className="text-foreground font-medium">App Version</Text>
                <Text className="text-sm text-muted mt-1">1.0.0</Text>
              </View>
              <TouchableOpacity className="px-4 py-3">
                <Text className="text-foreground font-medium">Help & Support</Text>
                <Text className="text-sm text-muted mt-1">Contact us</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <View className="px-6 py-6">
          <TouchableOpacity
            onPress={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="bg-error rounded-lg py-4 items-center"
          >
            <Text className="text-white font-semibold text-base">
              {logoutMutation.isPending ? "Logging out..." : "Logout"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
