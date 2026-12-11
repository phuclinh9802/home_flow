import {
    addCalendarDays,
    addCalendarMonths,
    addCalendarYears,
} from "./date-conversion";

import { getLocalDate } from "./local-calendar";

export type DatePresetId =
  | "today"
  | "yesterday"
  | "week"
  | "month"
  | "quarter"
  | "year";

export type DatePreset = {
  id: DatePresetId;
  label: string;
  date: string;
};

export function getDatePresets(
  referenceDate = getLocalDate(),
): DatePreset[] {
  return [
    {
      id: "today",
      label: "Today",
      date: referenceDate,
    },
    {
      id: "yesterday",
      label: "Yesterday",
      date: addCalendarDays(referenceDate, -1),
    },
    {
      id: "week",
      label: "1 week ago",
      date: addCalendarDays(referenceDate, -7),
    },
    {
      id: "month",
      label: "1 month ago",
      date: addCalendarMonths(referenceDate, -1),
    },
    {
      id: "quarter",
      label: "3 months ago",
      date: addCalendarMonths(referenceDate, -3),
    },
    {
      id: "year",
      label: "1 year ago",
      date: addCalendarYears(referenceDate, -1),
    },
  ];
}