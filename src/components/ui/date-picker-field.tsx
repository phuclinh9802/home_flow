import { useState } from "react";

import {
    Keyboard,
    Modal,
    Pressable,
    ScrollView,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { isValidCalendarDate } from "@/domain/utils/calendar-date";

import {
    formatCalendarDate,
} from "@/domain/utils/date-conversion";

import {
    getDatePresets,
    type DatePresetId,
} from "@/domain/utils/date-presets";

import { getLocalDate } from "@/domain/utils/local-calendar";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useTranslation } from "react-i18next";
import { AppButton } from "./app-button";
import { AppIcon } from "./app-icon";
import { AppText } from "./app-text";
import { CalendarPicker } from "./calendar-picker";
import { Separator } from "./separator";

const DATE_PRESET_TRANSLATION_KEYS = {
    today: "common.today",
    yesterday: "common.yesterday",
    week: "calendar.oneWeekAgo",
    month: "calendar.oneMonthAgo",
    quarter: "calendar.threeMonthsAgo",
    year: "calendar.oneYearAgo",
} as const satisfies Record<DatePresetId, string>;

type DatePickerFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;

    required?: boolean;
    disabled?: boolean;

    error?: string;
    helperText?: string;

    minimumDate?: string;
    maximumDate?: string;

    allowClear?: boolean;
    showQuickActions?: boolean;

    variant?: "outlined" | "underline";
};

export function DatePickerField({
    label,
    value,
    onChange,

    required = false,
    disabled = false,

    error,
    helperText,

    minimumDate,
    maximumDate,

    allowClear = false,
    showQuickActions = true,

    variant = "outlined",
}: DatePickerFieldProps) {
    const { colors, spacing, radius, isDark } =
        useHomeFlowTheme();
    const { t } = useTranslation();

    const [isOpen, setIsOpen] = useState(false);

    const [draftDate, setDraftDate] = useState(
        () => getLocalDate(),
    );

    const isOutlined = variant === "outlined";

    const hasValidDate = isValidCalendarDate(value);

    const displayValue = hasValidDate
        ? formatCalendarDate(value)
        : value || t("calendar.placeholder");

    const presets = getDatePresets();

    function isSelectable(date: string): boolean {
        if (!isValidCalendarDate(date)) {
            return false;
        }

        if (minimumDate && date < minimumDate) {
            return false;
        }

        if (maximumDate && date > maximumDate) {
            return false;
        }

        return true;
    }

    function openCalendar(): void {
        if (disabled) {
            return;
        }

        Keyboard.dismiss();

        let initialDate = hasValidDate
            ? value
            : getLocalDate();

        if (minimumDate && initialDate < minimumDate) {
            initialDate = minimumDate;
        }

        if (maximumDate && initialDate > maximumDate) {
            initialDate = maximumDate;
        }

        setDraftDate(initialDate);
        setIsOpen(true);
    }

    function closeCalendar(): void {
        setIsOpen(false);
    }

    function selectDate(date: string): void {
        if (!isSelectable(date)) {
            return;
        }

        setDraftDate(date);
    }

    function confirmDate(): void {
        if (disabled || !isSelectable(draftDate)) {
            return;
        }

        onChange(draftDate);
        closeCalendar();
    }

    function clearDate(): void {
        if (disabled || required || !allowClear) {
            return;
        }

        onChange("");
        closeCalendar();
    }

    return (
        <View style={{ gap: spacing.xs }}>
            <AppText
                variant="label"
                tone={error ? "error" : "textSecondary"}
            >
                {label}
                {required ? " *" : ""}
            </AppText>

            <Pressable
                disabled={disabled}
                onPress={openCalendar}
                accessibilityRole="button"
                accessibilityLabel={
                    required
                        ? `${label}, ${t("common.required")}`
                        : label
                }
                accessibilityValue={{ text: displayValue }}
                accessibilityHint={t("calendar.openPicker")}
                accessibilityState={{ disabled }}
                style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: spacing.sm,

                    minHeight: isOutlined ? 52 : 44,

                    paddingHorizontal: isOutlined
                        ? spacing.lg
                        : 0,

                    paddingVertical: spacing.sm,

                    backgroundColor: isOutlined
                        ? colors.surface
                        : "transparent",

                    borderWidth: isOutlined ? 1 : 0,
                    borderBottomWidth: 1,

                    borderColor: error
                        ? colors.error
                        : colors.border,

                    borderRadius: isOutlined
                        ? radius.md
                        : 0,

                    opacity: disabled
                        ? 0.6
                        : pressed
                            ? 0.75
                            : 1,
                })}
            >
                <AppIcon
                    name="calendar"
                    size={20}
                    tone={isDark ? "accent" : "primary"}
                />

                <AppText
                    variant="body"
                    tone={
                        value ? "text" : "textTertiary"
                    }
                    style={{ flex: 1 }}
                >
                    {displayValue}
                </AppText>

                <AppIcon
                    name="chevron.down"
                    size={14}
                    tone="textSecondary"
                />
            </Pressable>

            {error ? (
                <AppText
                    variant="caption"
                    tone="error"
                    accessibilityLiveRegion="polite"
                >
                    {error}
                </AppText>
            ) : helperText ? (
                <AppText
                    variant="caption"
                    tone="textSecondary"
                >
                    {helperText}
                </AppText>
            ) : null}

            <Modal
                visible={isOpen}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={closeCalendar}
            >
                <SafeAreaView
                    edges={["top", "bottom"]}
                    style={{
                        flex: 1,
                        backgroundColor: colors.background,
                    }}
                >
                    <ScrollView
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={{
                            padding: spacing.screen,
                            gap: spacing.xl,
                        }}
                    >
                        <View
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "space-between",
                            }}
                        >
                            <AppButton
                                label={t("common.cancel")}
                                variant="ghost"
                                size="small"
                                onPress={closeCalendar}
                            />

                            <AppText
                                variant="overline"
                                tone="textSecondary"
                            >
                                {t("calendar.selectDate")}
                            </AppText>

                            <AppButton
                                label={t("common.done")}
                                variant="ghost"
                                size="small"
                                disabled={
                                    disabled || !isSelectable(draftDate)
                                }
                                onPress={confirmDate}
                            />
                        </View>

                        <View style={{ gap: spacing.xs }}>
                            <AppText variant="h1">
                                {formatCalendarDate(draftDate)}
                            </AppText>

                            <AppText
                                variant="bodySmall"
                                tone="textSecondary"
                            >
                                {label}
                            </AppText>
                        </View>

                        <View
                            style={{
                                backgroundColor: colors.surface,
                                borderRadius: radius.xl,
                                padding: spacing.sm,
                                borderWidth: 1,
                                borderColor: colors.border,
                            }}
                        >
                            {isOpen ? (
                                <CalendarPicker
                                    value={draftDate}
                                    onChange={selectDate}
                                    minimumDate={minimumDate}
                                    maximumDate={maximumDate}
                                />
                            ) : null}
                        </View>

                        {showQuickActions ? (
                            <View style={{ gap: spacing.md }}>
                                <AppText
                                    variant="overline"
                                    tone="textSecondary"
                                >
                                    {t("calendar.quickSelect")}
                                </AppText>

                                <View
                                    style={{
                                        flexDirection: "row",
                                        flexWrap: "wrap",
                                        gap: spacing.sm,
                                    }}
                                >
                                    {presets.map((preset) => {
                                        const presetLabel = t(
                                            DATE_PRESET_TRANSLATION_KEYS[preset.id],
                                        );

                                        const isSelected =
                                            draftDate === preset.date;

                                        const isDisabled =
                                            disabled || !isSelectable(preset.date);

                                        return (
                                            <Pressable
                                                key={preset.id}
                                                disabled={isDisabled}
                                                accessibilityRole="button"
                                                accessibilityLabel={presetLabel}
                                                accessibilityState={{
                                                    selected: isSelected,
                                                    disabled: isDisabled,
                                                }}
                                                onPress={() => selectDate(preset.date)}
                                                style={({ pressed }) => ({
                                                    flexBasis: "30%",
                                                    flexGrow: 1,
                                                    minHeight: 44,
                                                    padding: spacing.sm,

                                                    flexDirection: "row",
                                                    alignItems: "center",
                                                    justifyContent: "center",

                                                    borderRadius: radius.lg,
                                                    borderWidth: 1,

                                                    backgroundColor: isSelected
                                                        ? colors.primarySoft
                                                        : colors.surface,

                                                    borderColor: isSelected
                                                        ? colors.primaryLight
                                                        : colors.border,

                                                    opacity: isDisabled
                                                        ? 0.4
                                                        : pressed
                                                            ? 0.75
                                                            : 1,
                                                })}
                                            >
                                                <AppText
                                                    variant="caption"
                                                    tone={isSelected ? "primaryLight" : "text"}
                                                    style={{
                                                        flex: 1,
                                                        textAlign: "center",
                                                        fontWeight: isSelected ? "600" : "400",
                                                    }}
                                                >
                                                    {presetLabel}
                                                </AppText>
                                            </Pressable>
                                        );
                                    })}
                                </View>
                            </View>
                        ) : null}

                        <Separator />

                        <AppButton
                            label={t("calendar.confirmDate")}
                            shape="pill"
                            disabled={
                                disabled || !isSelectable(draftDate)
                            }
                            onPress={confirmDate}
                        />

                        {allowClear && !required && value ? (
                            <AppButton
                                label={t("calendar.clearDate")}
                                variant="ghost"
                                disabled={disabled}
                                onPress={clearDate}
                            />
                        ) : null}
                    </ScrollView>
                </SafeAreaView>
            </Modal>
        </View>
    );
}