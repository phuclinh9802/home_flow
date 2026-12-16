
import { useCallback, useState } from "react";

import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
} from "expo-router";

import * as SplashScreen from "expo-splash-screen";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";

import { HomeFlowSplash } from "@/components/motion/homeflow-splash";

import {
  DATABASE_NAME,
  initializeDatabase,
} from "@/data/database/database";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { AppServicesProvider } from "@/providers/app-services-provider";
import { LocalizationProvider } from "@/providers/localization-provider";
import { PropertyProvider } from "@/providers/property-provider";
import { StartupContext } from "@/providers/startup-context";
import { ToastProvider } from "@/providers/toast-provider";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { colors, isDark } = useHomeFlowTheme();

  const baseTheme = isDark
    ? DarkTheme
    : DefaultTheme;

  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: isDark
        ? colors.accent
        : colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.error,
    },
  };

  const [isRevealed, setIsRevealed] = useState(false);

  const [
    isLocalizationInitialized,
    setIsLocalizationInitialized,
  ] = useState(false);

  const handleLocalizationInitialized =
    useCallback(() => {
      setIsLocalizationInitialized(true);
    }, []);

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
          isReady={isLocalizationInitialized}
        />

        <SQLiteProvider
          databaseName={DATABASE_NAME}
          onInit={initializeDatabase}
        >
          <AppServicesProvider>
            <LocalizationProvider
              onInitialized={handleLocalizationInitialized}
            >
              <PropertyProvider>
                <ToastProvider>

                  <Stack
                    screenOptions={{
                      headerShown: false,
                      contentStyle: {
                        backgroundColor:
                          colors.background,
                      },
                    }}
                  >
                    <Stack.Screen
                      name="(tabs)"
                    />

                    <Stack.Screen
                      name="settings/preferences"
                      options={{
                        presentation: "card",
                        animation: "default",
                        gestureEnabled: true,
                      }}
                    />

                    <Stack.Screen
                      name="settings/language"
                      options={{
                        presentation: "card",
                        animation: "default",
                        gestureEnabled: true,
                      }}
                    />

                    <Stack.Screen
                      name="property/edit"
                      options={{
                        presentation: "card",
                        animation: "default",
                        gestureEnabled: false,
                      }}
                    />
                    <Stack.Screen
                      name="transaction/create"
                      options={{
                        presentation: "card",
                        animation: "slide_from_bottom",
                        gestureEnabled: false,
                      }}
                    />
                    <Stack.Screen
                      name="transaction/[id]"
                      options={{
                        presentation: "card",
                        animation: "default",
                        gestureEnabled: true,
                      }}
                    />
                    <Stack.Screen
                      name="transaction/edit/[id]"
                      options={{
                        presentation: "card",
                        animation: "slide_from_bottom",
                        gestureEnabled: false,
                      }}
                    />
                  </Stack>
                </ToastProvider>
              </PropertyProvider>
            </LocalizationProvider>
          </AppServicesProvider>
        </SQLiteProvider>
      </StartupContext.Provider>
    </ThemeProvider>
  );
}
