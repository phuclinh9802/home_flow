
import { Pressable, View } from "react-native";

import Animated, {
  FadeInDown,
  FadeOutUp,
  ReduceMotion,
} from "react-native-reanimated";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import type { ToastInput } from "@/providers/toast-context";
import { useTranslation } from "react-i18next";
import { AppIcon } from "./app-icon";
import { AppText } from "./app-text";

type AppToastProps = ToastInput & {
  onDismiss: () => void;
};

export function AppToast({
  title,
  message,
  tone = "success",
  onDismiss,
}: AppToastProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();
  const { t } = useTranslation();

  const isCompact =
    tone === "success" && !message;

  const appearance = {
    success: {
      background: colors.successSoft,
      foreground: colors.success,
      icon: "checkmark.circle.fill",
    },
    error: {
      background: colors.errorSoft,
      foreground: colors.error,
      icon: "exclamationmark.circle.fill",
    },
    info: {
      background: colors.surfaceElevated,
      foreground: colors.primaryLight,
      icon: "info.circle.fill",
    },
  } as const;

  const current = appearance[tone];

  return (
    <Animated.View
      entering={FadeInDown
        .duration(250)
        .reduceMotion(ReduceMotion.System)}
      exiting={FadeOutUp
        .duration(180)
        .reduceMotion(ReduceMotion.System)}
      style={{
        alignSelf: isCompact
          ? "center"
          : "stretch",
        maxWidth: "100%",
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        paddingHorizontal: spacing.lg,
        paddingVertical: isCompact
          ? spacing.md
          : spacing.lg,
        backgroundColor: current.background,
        borderRadius: isCompact
          ? radius.full
          : radius.lg,
        borderWidth: 1,
        borderColor: colors.separator,
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 12,
        shadowOffset: {
          width: 0,
          height: 4,
        },
        elevation: 4,
      }}
    >
      <AppIcon
        name={current.icon}
        size={isCompact ? 20 : 24}
        tone={
          tone === "info"
            ? "primaryLight"
            : tone
        }
      />

      <View
        accessibilityLiveRegion="polite"
        style={{
          flex: isCompact ? undefined : 1,
          flexShrink: 1,
          gap: spacing.xxs,
        }}
      >
        <AppText
          variant="label"
          tone="text"
        >
          {title}
        </AppText>

        {message ? (
          <AppText
            variant="caption"
            tone="textSecondary"
          >
            {message}
          </AppText>
        ) : null}
      </View>

      {!isCompact ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("common.dismissNotification")}
          onPress={onDismiss}
          style={{
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AppIcon
            name="xmark"
            size={14}
            tone="textSecondary"
          />
        </Pressable>
      ) : null}
    </Animated.View>
  );
}
