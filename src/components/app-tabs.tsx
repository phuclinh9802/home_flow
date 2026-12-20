import type { ComponentProps } from "react";

import {
  HomeFlowTabBar,
} from "@/components/navigation/homeflow-tab-bar";
import { AppIcon } from "@/components/ui/app-icon";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { TopTabs } from "expo-router/js-top-tabs";
import { useTranslation } from "react-i18next";
import { useWindowDimensions } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
type IconName = ComponentProps<typeof AppIcon>["name"];

const TAB_ITEMS = [
  {
    name: "index",
    titleKey: "navigation.home",
    icon: "house",
    focusedIcon: "house.fill",
  },
  {
    name: "money",
    titleKey: "navigation.money",
    icon: "wallet.pass",
    focusedIcon: "wallet.pass.fill",
  },
  {
    name: "forecast",
    titleKey: "navigation.forecast",
    icon: "chart.line.uptrend.xyaxis",
    focusedIcon: "chart.line.uptrend.xyaxis",
  },
  {
    name: "projects",
    titleKey: "navigation.projects",
    icon: "hammer",
    focusedIcon: "hammer.fill",
  },
  {
    name: "services",
    titleKey: "navigation.services",
    icon: "wrench.and.screwdriver",
    focusedIcon: "wrench.and.screwdriver.fill",
  },
] as const satisfies readonly {
  name: string;
  titleKey: `navigation.${keyof typeof import("@/localization/resources/en").en.navigation}`;
  icon: IconName;
  focusedIcon: IconName;
}[];

export default function AppTabs() {
  const { t } = useTranslation();
  const { colors, isDark } = useHomeFlowTheme();
  const { width } = useWindowDimensions();

  const reduceMotion = useReducedMotion();

  return (
    <TopTabs
      initialLayout={{ width }}
      tabBarPosition="bottom"
      tabBar={(props) => (
        <HomeFlowTabBar {...props} />
      )}
      screenOptions={{
        swipeEnabled: !reduceMotion,

        animationEnabled: !reduceMotion,

        lazy: false,

        lazyPreloadDistance: 0,

        sceneStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      {TAB_ITEMS.map((tab) => (
        <TopTabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.titleKey),

            tabBarAccessibilityLabel: t(tab.titleKey),

            tabBarButtonTestID: `tab-${tab.name}`,

            tabBarIcon: ({ focused }) => (
              <AppIcon
                name={
                  focused
                    ? tab.focusedIcon
                    : tab.icon
                }
                size={24}
                tone={
                  focused
                    ? isDark
                      ? "accent"
                      : "primary"
                    : "textSecondary"
                }
              />
            ),
          }}
        />
      ))}
    </TopTabs>
  );
}
