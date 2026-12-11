
import { Tabs } from "expo-router/js-tabs";
import { Easing } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { AppIcon } from "@/components/ui/app-icon";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

export default function AppTabs() {
  const { colors, isDark } = useHomeFlowTheme();
  const reduceMotion = useReducedMotion();

  const activeColor = isDark
    ? colors.accent
    : colors.primary;

  const inactiveColor = colors.textSecondary;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        animation: reduceMotion
          ? "none"
          : "shift",

        transitionSpec: {
          animation: "timing",
          config: {
            duration: reduceMotion ? 0 : 200,
            easing: Easing.inOut(Easing.ease),
          },
        },

        sceneStyle: {
          backgroundColor: colors.background,
        },

        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,

        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.separator,
          borderTopWidth: 1,
          elevation: 0,
          shadowOpacity: 0,
          paddingTop: 6,
        },

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
        },

        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name={focused ? "house.fill" : "house"}
              size={24}
              tone={
                focused
                  ? isDark ? "accent" : "primary"
                  : "textSecondary"
              }
            />
          ),
        }}
      />

      <Tabs.Screen
        name="money"
        options={{
          title: "Money",
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name={
                focused
                  ? "wallet.pass.fill"
                  : "wallet.pass"
              }
              size={24}
              tone={
                focused
                  ? isDark ? "accent" : "primary"
                  : "textSecondary"
              }
            />
          ),
        }}
      />

      <Tabs.Screen
        name="forecast"
        options={{
          title: "Forecast",
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name="chart.line.uptrend.xyaxis"
              size={24}
              tone={
                focused
                  ? isDark ? "accent" : "primary"
                  : "textSecondary"
              }
            />
          ),
        }}
      />

      <Tabs.Screen
        name="projects"
        options={{
          title: "Projects",
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name={focused ? "hammer.fill" : "hammer"}
              size={24}
              tone={
                focused
                  ? isDark ? "accent" : "primary"
                  : "textSecondary"
              }
            />
          ),
        }}
      />

      <Tabs.Screen
        name="services"
        options={{
          title: "Services",
          tabBarIcon: ({ focused }) => (
            <AppIcon
              name={
                focused
                  ? "wrench.and.screwdriver.fill"
                  : "wrench.and.screwdriver"
              }
              size={24}
              tone={
                focused
                  ? isDark ? "accent" : "primary"
                  : "textSecondary"
              }
            />
          ),
        }}
      />
    </Tabs>
  );
}
