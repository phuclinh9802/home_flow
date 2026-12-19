import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Pressable, TextInput, View } from "react-native";

import Animated, {
  Easing,
  ReduceMotion,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { AppIcon } from "@/components/ui/app-icon";
import { HomeFlowMotion } from "@/constants/homeflow-motion";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type TransactionSearchBarProps = {
  value: string;
  onChange: (value: string) => void;
};

export function TransactionSearchBar({
  value,
  onChange,
}: TransactionSearchBarProps) {
  const { t } = useTranslation();
  const { colors, spacing, radius, typography } = useHomeFlowTheme();

  const [isFocused, setIsFocused] = useState(false);

  const focusProgress = useSharedValue(0);

  const inactiveColor = colors.surfaceSecondary;
  const activeColor = colors.primaryLight;

  const animatedBorder = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      focusProgress.get(),
      [0, 1],
      [inactiveColor, activeColor],
    ),
  }));

  function handleFocus(focused: boolean): void {
    setIsFocused(focused);

    focusProgress.set(
      withTiming(focused ? 1 : 0, {
        duration: HomeFlowMotion.duration.fast,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }

  return (
    <Animated.View
      style={[
        {
          flex: 1,
          minWidth: 0,
          minHeight: 44,
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.sm,
          paddingLeft: spacing.md,
          paddingRight: spacing.xs,
          backgroundColor: colors.surfaceSecondary,
          borderWidth: 1,
          borderRadius: radius.md,
        },
        animatedBorder,
      ]}
    >
      <AppIcon
        name="magnifyingglass"
        size={16}
        tone={isFocused ? "primaryLight" : "textTertiary"}
      />

      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={() => handleFocus(true)}
        onBlur={() => handleFocus(false)}
        placeholder={t("finance.searchTransactions")}
        placeholderTextColor={colors.textTertiary}
        selectionColor={colors.primaryLight}
        accessibilityLabel={t("finance.searchTransactions")}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        style={[
          typography.bodySmall,
          {
            flex: 1,
            minWidth: 0,
            minHeight: 42,
            color: colors.text,
            paddingVertical: spacing.xs,
          },
        ]}
      />

      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("transactionHistory.clearSearch")}
          onPress={() => onChange("")}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <AppIcon name="xmark.circle.fill" size={16} tone="textTertiary" />
        </Pressable>
      ) : (
        <View style={{ width: spacing.sm }} />
      )}
    </Animated.View>
  );
}
