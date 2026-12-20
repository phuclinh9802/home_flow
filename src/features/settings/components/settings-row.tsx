import type { ComponentProps } from "react";

import {
    Pressable,
    View,
} from "react-native";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type SettingsRowProps = {
  title: string;
  subtitle?: string;
  icon: ComponentProps<typeof AppIcon>["name"];
  onPress?: () => void;
};

export function SettingsRow({
  title,
  subtitle,
  icon,
  onPress,
}: SettingsRowProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  const content = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        minHeight: 56,
        paddingVertical: spacing.sm,
      }}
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

        {subtitle ? (
          <AppText
            variant="caption"
            tone="textSecondary"
          >
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {onPress ? (
        <AppIcon
          name="chevron.right"
          size={14}
          tone="textTertiary"
        />
      ) : null}
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        subtitle
          ? `${title}, ${subtitle}`
          : title
      }
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.65 : 1,
      })}
    >
      {content}
    </Pressable>
  );
}