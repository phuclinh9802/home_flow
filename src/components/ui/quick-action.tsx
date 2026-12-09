
import type { ComponentProps } from "react";
import { Pressable, View } from "react-native";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { AppIcon } from "./app-icon";
import { AppText } from "./app-text";

type QuickActionProps = {
  label: string;
  icon: ComponentProps<typeof AppIcon>["name"];
  onPress: () => void;
  disabled?: boolean;
};

export function QuickAction({
  label,
  icon,
  onPress,
  disabled = false,
}: QuickActionProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 80,
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.sm,
        opacity: disabled
          ? 0.5
          : pressed
            ? 0.7
            : 1,
      })}
    >
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: radius.full,
          backgroundColor: colors.primarySoft,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <AppIcon
          name={icon}
          size={23}
          tone="primaryLight"
        />
      </View>

      <AppText
        variant="caption"
        style={{
          textAlign: "center",
          fontWeight: "500",
        }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
