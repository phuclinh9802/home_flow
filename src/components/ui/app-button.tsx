import {
    ActivityIndicator,
    Pressable,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { AppText } from "./app-text";

type AppButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function AppButton({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  loadingLabel,
  style,
}: AppButtonProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  const isDisabled = disabled || loading;
  const isPrimary = variant === "primary";

  const foregroundColor = isPrimary
    ? colors.onPrimary
    : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        loading ? loadingLabel ?? label : label
      }
      accessibilityState={{
        disabled: isDisabled,
        busy: loading,
      }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 52,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: spacing.xl,
          paddingVertical: spacing.md,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: isPrimary
            ? colors.primary
            : colors.border,
          backgroundColor: isPrimary
            ? colors.primary
            : colors.surface,
          opacity: isDisabled
            ? 0.6
            : pressed
              ? 0.85
              : 1,
        },
        style,
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.sm,
        }}
      >
        {loading ? (
          <ActivityIndicator
            size="small"
            color={foregroundColor}
          />
        ) : null}

        <AppText
          variant="label"
          tone={isPrimary ? "onPrimary" : "text"}
          style={{ textAlign: "center" }}
        >
          {loading ? loadingLabel ?? label : label}
        </AppText>
      </View>
    </Pressable>
  );
}
