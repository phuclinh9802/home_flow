
import type { ComponentProps } from "react";
import {
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import Animated, {
  Easing,
  interpolateColor,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { HomeFlowMotion } from "@/constants/homeflow-motion";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useTranslation } from "react-i18next";
import { AppIcon } from "./app-icon";
import { AppText } from "./app-text";

type AppInputProps = TextInputProps & {
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  prefix?: string;
  icon?: ComponentProps<typeof AppIcon>["name"];
  variant?: "outlined" | "underline";
  emphasis?: "normal" | "financial";
};

export function AppInput({
  label,
  required = false,
  helperText,
  error,
  prefix,
  icon,
  variant = "outlined",
  emphasis = "normal",
  editable = true,
  style,
  onFocus,
  onBlur,
  ...props
}: AppInputProps) {
  const { colors, spacing, radius, typography } =
    useHomeFlowTheme();
  const { t } = useTranslation();

  const focusProgress = useSharedValue(0);

  const isOutlined = variant === "outlined";
  const isFinancial = emphasis === "financial";

  const inactiveColor = colors.border;
  const activeColor = colors.primaryLight;
  const errorColor = colors.error;

  const animatedBorder = useAnimatedStyle(() => ({
    borderColor: error
      ? errorColor
      : interpolateColor(
        focusProgress.get(),
        [0, 1],
        [inactiveColor, activeColor],
      ),
  }));

  function animateFocus(focused: boolean): void {
    focusProgress.set(
      withTiming(focused ? 1 : 0, {
        duration: HomeFlowMotion.duration.fast,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText
        variant="label"
        tone={error ? "error" : "textSecondary"}
      >
        {label}
        {required ? " *" : ""}
      </AppText>

      <Animated.View
        style={[
          {
            flexDirection: "row",
            alignItems: props.multiline
              ? "flex-start"
              : "center",
            gap: prefix ? spacing.xxs : spacing.sm,
            minHeight: isOutlined ? 52 : 44,
            paddingHorizontal: isOutlined
              ? spacing.lg
              : 0,
            backgroundColor: isOutlined
              ? colors.surface
              : "transparent",
            borderWidth: isOutlined ? 1 : 0,
            borderBottomWidth: 1,
            borderRadius: isOutlined
              ? radius.md
              : 0,
            opacity: editable ? 1 : 0.6,
          },
          animatedBorder,
        ]}
      >
        {icon ? (
          <View
            style={{
              paddingTop: props.multiline
                ? spacing.sm
                : 0,
            }}
          >
            <AppIcon
              name={icon}
              size={20}
              tone="primaryLight"
            />
          </View>
        ) : null}

        {prefix ? (
          <AppText
            variant={
              isFinancial ? "currencyInput" : "body"
            }
            tone={isFinancial ? "text" : "textSecondary"}
          >
            {prefix}
          </AppText>
        ) : null}

        <TextInput
          {...props}
          editable={editable}
          accessibilityLabel={
            props.accessibilityLabel ??
            (required
              ? `${label}, ${t("common.required")}`
              : label)
          }
          placeholderTextColor={colors.textTertiary}
          selectionColor={colors.primaryLight}
          onFocus={(event) => {
            animateFocus(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            animateFocus(false);
            onBlur?.(event);
          }}
          style={[
            isFinancial
              ? typography.currencyInput
              : typography.body,
            {
              flex: 1,
              minHeight: isOutlined ? 50 : 44,
              paddingVertical: isOutlined
                ? spacing.md
                : spacing.sm,
              color: colors.text,
              textAlignVertical: props.multiline
                ? "top"
                : "center",
            },
            style,
          ]}
        />
      </Animated.View>

      {error ? (
        <AppText
          variant="caption"
          tone="error"
          accessibilityLiveRegion="polite"
        >
          {error}
        </AppText>
      ) : helperText ? (
        <AppText
          variant="caption"
          tone="textSecondary"
        >
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}
