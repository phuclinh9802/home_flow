
import type { ComponentProps } from "react";
import { View } from "react-native";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { AppButton } from "./app-button";
import { AppIcon } from "./app-icon";
import { AppText } from "./app-text";

type EmptyStateProps = {
  icon: ComponentProps<typeof AppIcon>["name"];
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  return (
    <View
      style={{
        alignItems: "center",
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.lg,
        gap: spacing.md,
      }}
    >
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: radius.full,
          backgroundColor: colors.surfaceSecondary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <AppIcon
          name={icon}
          size={24}
          tone="textSecondary"
        />
      </View>

      <View
        style={{
          alignItems: "center",
          gap: spacing.xs,
        }}
      >
        <AppText
          variant="body"
          style={{
            fontWeight: "600",
            textAlign: "center",
          }}
        >
          {title}
        </AppText>

        <AppText
          variant="bodySmall"
          tone="textSecondary"
          style={{
            textAlign: "center",
            maxWidth: 280,
          }}
        >
          {description}
        </AppText>
      </View>

      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          shape="pill"
          size="medium"
        />
      ) : null}
    </View>
  );
}
