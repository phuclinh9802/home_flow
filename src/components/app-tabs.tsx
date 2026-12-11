import type { ComponentProps } from "react";

import {
  HomeFlowTabBar,
} from "@/components/navigation/homeflow-tab-bar";
import { TopTabs } from "expo-router/js-top-tabs";
import { useWindowDimensions } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { AppIcon } from "@/components/ui/app-icon";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type IconName = ComponentProps<typeof AppIcon>["name"];

const TAB_ITEMS = [
  {
    name: "index",
    title: "Home",
    icon: "house",
    focusedIcon: "house.fill",
  },
  {
    name: "money",
    title: "Money",
    icon: "wallet.pass",
    focusedIcon: "wallet.pass.fill",
  },
  {
    name: "forecast",
    title: "Forecast",
    icon: "chart.line.uptrend.xyaxis",
    focusedIcon: "chart.line.uptrend.xyaxis",
  },
  {
    name: "projects",
    title: "Projects",
    icon: "hammer",
    focusedIcon: "hammer.fill",
  },
  {
    name: "services",
    title: "Services",
    icon: "wrench.and.screwdriver",
    focusedIcon: "wrench.and.screwdriver.fill",
  },
] as const satisfies readonly {
  name: string;
  title: string;
  icon: IconName;
  focusedIcon: IconName;
}[];

export default function AppTabs() {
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
            title: tab.title,

            tabBarAccessibilityLabel: tab.title,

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
