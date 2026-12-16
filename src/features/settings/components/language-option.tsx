import type { ComponentProps } from "react";

import {
    ActivityIndicator,
    Pressable,
    View,
} from "react-native";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type LanguageOptionProps = {
  title: string;
  subtitle: string;
  icon: ComponentProps<typeof AppIcon>["name"];
  selected: boolean;
  disabled?: boolean;
  loading?: boolean;
  onPress: () => void;
};

export function LanguageOption({
  title,
  subtitle,
  icon,
  selected,
  disabled = false,
  loading = false,
  onPress,
}: LanguageOptionProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={`${title}, ${subtitle}`}
      accessibilityState={{
        checked: selected,
        disabled,
        busy: loading,
      }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        minHeight: 64,
        paddingVertical: spacing.sm,
        opacity: pressed ? 0.65 : 1,
      })}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: radius.md,
          backgroundColor: colors.surfaceSecondary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <AppIcon
          name={icon}
          size={20}
          tone="accent"
        />
      </View>

      <View
        style={{
          flex: 1,
          gap: spacing.xxs,
        }}
      >
        <AppText style={{ fontWeight: "600" }}>
          {title}
        </AppText>

        <AppText
          variant="caption"
          tone="textSecondary"
        >
          {subtitle}
        </AppText>
      </View>

      {loading ? (
        <ActivityIndicator
          size="small"
          color={colors.accent}
        />
      ) : (
        <AppIcon
          name={
            selected
              ? "checkmark.circle.fill"
              : "circle"
          }
          size={22}
          tone={
            selected
              ? "accent"
              : "textTertiary"
          }
        />
      )}
    </Pressable>
  );
}