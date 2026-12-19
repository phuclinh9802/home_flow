import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";

import {
    addCalendarMonths,
    parseLocalCalendarDate,
} from "@/domain/utils/date-conversion";

import { getLocalMonth } from "@/domain/utils/local-calendar";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type FinancialMonthSelectorProps = {
  month: string;
  onChange: (month: string) => void;
};

export function FinancialMonthSelector({
  month,
  onChange,
}: FinancialMonthSelectorProps) {
  const { t } = useTranslation();
  const { colors, spacing, radius, isDark } = useHomeFlowTheme();

  const currentMonth = getLocalMonth();

  const isCurrentMonth = month === currentMonth;

  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(parseLocalCalendarDate(`${month}-01`));

  function moveMonth(offset: number): void {
    const nextDate = addCalendarMonths(`${month}-01`, offset);

    onChange(nextDate.slice(0, 7));
  }

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: 44,
        gap: spacing.xs,
      }}
    >
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.sm,
        }}
      >
        <AppIcon
          name="calendar"
          size={16}
          tone={isDark ? "accent" : "primary"}
        />

        <AppText
          variant="body"
          accessibilityLiveRegion="polite"
          numberOfLines={1}
          style={{
            flexShrink: 1,
            fontWeight: "600",
          }}
        >
          {monthLabel}
        </AppText>
      </View>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        {!isCurrentMonth ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("periods.returnToCurrentMonth")}
            onPress={() => onChange(currentMonth)}
            style={({ pressed }) => ({
              minHeight: 44,
              paddingHorizontal: spacing.sm,
              justifyContent: "center",
              opacity: pressed ? 0.5 : 1,
            })}
          >
            <AppText
              variant="caption"
              tone="primaryLight"
              style={{ fontWeight: "600" }}
            >
              {t("common.today")}
            </AppText>
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("periods.previousMonth")}
          onPress={() => moveMonth(-1)}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.md,
            backgroundColor: pressed ? colors.surfaceSecondary : "transparent",
          })}
        >
          <AppIcon name="chevron.left" size={16} tone="textSecondary" />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("periods.nextMonth")}
          onPress={() => moveMonth(1)}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.md,
            backgroundColor: pressed ? colors.surfaceSecondary : "transparent",
          })}
        >
          <AppIcon name="chevron.right" size={16} tone="textSecondary" />
        </Pressable>
      </View>
    </View>
  );
}
