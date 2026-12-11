import type {
    MaterialTopTabBarProps,
} from "expo-router/js-top-tabs";

import {
    Pressable,
    StyleSheet,
    View,
} from "react-native";

import { AppText } from "@/components/ui/app-text";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

export function HomeFlowTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: MaterialTopTabBarProps) {
  const { colors, isDark } = useHomeFlowTheme();

  const activeColor = isDark
    ? colors.accent
    : colors.primary;

  const inactiveColor = colors.textSecondary;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.separator,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];

        const focused = state.index === index;

        const color = focused
          ? activeColor
          : inactiveColor;

        const label =
          typeof options.tabBarLabel === "string"
            ? options.tabBarLabel
            : options.title ?? route.name;

        const handlePress = () => {
          const event = emitter.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!focused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        const handleLongPress = () => {
          emitter.emit({
            type: "tabLongPress",
            target: route.key,
          });
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{
              selected: focused,
            }}
            accessibilityLabel={
              options.tabBarAccessibilityLabel ?? label
            }
            testID={options.tabBarButtonTestID}
            onPress={handlePress}
            onLongPress={handleLongPress}
            style={({ pressed }) => [
              styles.tab,
              {
                opacity: pressed ? 0.65 : 1,
              },
            ]}
          >
            {options.tabBarIcon?.({
              focused,
              color,
            })}

            <AppText
              variant="caption"
              style={[
                styles.label,
                { color },
              ]}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingTop: 6,
  },

  tab: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  label: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "600",
    textAlign: "center",
  },
});