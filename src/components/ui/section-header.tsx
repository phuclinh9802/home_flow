
import {
    Pressable,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { AppText } from "./app-text";

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  style,
}: SectionHeaderProps) {
  const { spacing, radius, colors } =
    useHomeFlowTheme();

  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.md,
        },
        style,
      ]}
    >
      <View
        style={{
          flex: 1,
          gap: spacing.xxs,
        }}
      >
        <AppText
          variant="h3"
          accessibilityRole="header"
        >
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

      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          style={({ pressed }) => ({
            minHeight: 44,
            minWidth: 44,
            justifyContent: "center",
            paddingHorizontal: spacing.sm,
            borderRadius: radius.sm,
            backgroundColor: pressed
              ? colors.primarySoft
              : "transparent",
          })}
        >
          <AppText
            variant="label"
            tone="success"
          >
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}
