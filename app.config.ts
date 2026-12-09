import type { ExpoConfig } from "expo/config";

// Permanent once an app is installed/published under it.
const bundleId = "com.ayush11man.fintracker";

const config: ExpoConfig = {
  name: "Fin Tracker",
  slug: "fin-tracker",
  version: "1.1.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "fintracker",
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  ios: {
    supportsTablet: true,
    bundleIdentifier: bundleId,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
    package: bundleId,
    versionCode: 1,
  },
  web: {
    bundler: "metro",
    // Single-page build: one index.html, works on any static host.
    output: "single",
    favicon: "./assets/images/favicon.png",
    name: "Fin Tracker",
    shortName: "Fin Tracker",
    themeColor: "#0a7ea4",
    backgroundColor: "#ffffff",
  },
  plugins: [
    "expo-router",
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        backgroundColor: "#ffffff",
        dark: {
          backgroundColor: "#000000",
        },
      },
    ],
    [
      "expo-build-properties",
      {
        android: {
          buildArchs: ["armeabi-v7a", "arm64-v8a"],
          minSdkVersion: 24,
        },
      },
    ],
  ],
  owner: "ayush11man",
  extra: {
    eas: {
      projectId: "a76cb9eb-ca6a-4238-bb8e-4eca18d58a4c",
    },
  },
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
