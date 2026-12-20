import { DatePicker, Host } from "@expo/ui/swift-ui";

import { useFormatters } from "@/localization/formatting";
import {
  datePickerStyle,
  environment,
  labelsHidden,
} from "@expo/ui/swift-ui/modifiers";
import { useMemo } from "react";

import { parseLocalCalendarDate } from "@/domain/utils/date-conversion";

import { getLocalDate } from "@/domain/utils/local-calendar";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useTranslation } from "react-i18next";
import type { CalendarPickerProps } from "./calendar-picker.types";

export function CalendarPicker({
  value,
  onChange,
  minimumDate,
  maximumDate,
}: CalendarPickerProps) {
  const { t } = useTranslation();
  const { locale } = useFormatters();
  const nativeLocale = locale.replace(/-/g, "_");
  const { colors, isDark } = useHomeFlowTheme();

  const selection = useMemo(() => parseLocalCalendarDate(value), [value]);

  const range = useMemo(() => {
    if (!minimumDate && !maximumDate) {
      return undefined;
    }

    const start = minimumDate ? parseLocalCalendarDate(minimumDate) : undefined;

    const end = maximumDate ? parseLocalCalendarDate(maximumDate) : undefined;

    start?.setHours(0, 0, 0, 0);
    end?.setHours(23, 59, 59, 999);

    return { start, end };
  }, [minimumDate, maximumDate]);

  return (
    <Host
      matchContents={{ vertical: true }}
      colorScheme={isDark ? "dark" : "light"}
      seedColor={isDark ? colors.accent : colors.primary}
      style={{ width: "100%" }}
    >
      <DatePicker
        title={t("calendar.selectDate")}
        selection={selection}
        range={range}
        displayedComponents={["date"]}
        onDateChange={(date) => {
          onChange(getLocalDate(date));
        }}
        modifiers={[
          datePickerStyle("graphical"),
          labelsHidden(),
          environment("locale", nativeLocale),
        ]}
      />
    </Host>
  );
}
