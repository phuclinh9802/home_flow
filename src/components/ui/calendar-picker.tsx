import { View } from "react-native";

import { addCalendarDays } from "@/domain/utils/date-conversion";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useFormatters } from "@/localization/formatting";

import { useTranslation } from "react-i18next";
import { AppButton } from "./app-button";
import { AppText } from "./app-text";
import type { CalendarPickerProps } from "./calendar-picker.types";

export function CalendarPicker({
  value,
  onChange,
  minimumDate,
  maximumDate,
}: CalendarPickerProps) {
  const { spacing } = useHomeFlowTheme();
  const { t } = useTranslation();
  const { formatDate } = useFormatters();
  function moveDate(days: number): void {
    let nextDate: string;

    try {
      nextDate = addCalendarDays(value, days);
    } catch {
      return;
    }

    if (minimumDate && nextDate < minimumDate) {
      return;
    }

    if (maximumDate && nextDate > maximumDate) {
      return;
    }

    onChange(nextDate);
  }

  return (
    <View style={{ gap: spacing.lg }}>
      <AppText variant="h2" style={{ textAlign: "center" }}>
        {formatDate(value)}
      </AppText>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          gap: spacing.sm,
        }}
      >
        <AppButton
          label={t("calendar.previous30Days")}
          variant="secondary"
          size="small"
          onPress={() => moveDate(-30)}
        />

        <AppButton
          label={t("calendar.next30Days")}
          variant="secondary"
          size="small"
          onPress={() => moveDate(30)}
        />
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          gap: spacing.sm,
        }}
      >
        <AppButton
          label={t("calendar.previousDay")}
          variant="ghost"
          size="small"
          onPress={() => moveDate(-1)}
        />

        <AppButton
          label={t("calendar.nextDay")}
          variant="ghost"
          size="small"
          onPress={() => moveDate(1)}
        />
      </View>
    </View>
  );
}
