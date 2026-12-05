import { SQLiteProvider } from "expo-sqlite";

import {
  DATABASE_NAME,
  initializeDatabase,
} from "@/data/database/database";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import AppTabs from "@/components/app-tabs";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const { colors, isDark } = useHomeFlowTheme();

  const baseTheme = isDark ? DarkTheme : DefaultTheme;

  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: isDark ? colors.accent : colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.error,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <AnimatedSplashOverlay />
      <SQLiteProvider
        databaseName={DATABASE_NAME}
        onInit={initializeDatabase}
      >
        <AppTabs />
      </SQLiteProvider>
    </ThemeProvider>
  );
}
