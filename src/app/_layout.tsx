
import AppTabs from "@/components/app-tabs";
import { HomeFlowSplash } from "@/components/motion/homeflow-splash";
import { useCallback, useState } from "react";

import {
  DATABASE_NAME,
  initializeDatabase,
} from "@/data/database/database";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { AppServicesProvider } from "@/providers/app-services-provider";
import { PropertyProvider } from "@/providers/property-provider";
import { StartupContext } from "@/providers/startup-context";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";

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

  const [isRevealed, setIsRevealed] =
    useState(false);

  const handleReveal = useCallback(() => {
    setIsRevealed(true);
  }, []);

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar
        style={isDark ? "light" : "dark"}
      />

      <StartupContext.Provider
        value={{ isRevealed }}
      >
        <HomeFlowSplash
          onReveal={handleReveal}
        />

        <SQLiteProvider
          databaseName={DATABASE_NAME}
          onInit={initializeDatabase}
        >
          <AppServicesProvider>
            <PropertyProvider>
              <AppTabs />
            </PropertyProvider>
          </AppServicesProvider>
        </SQLiteProvider>
      </StartupContext.Provider>
    </ThemeProvider>
  );

}
