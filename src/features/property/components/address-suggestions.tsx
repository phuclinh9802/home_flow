import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Linking,
    Pressable,
    View,
} from "react-native";

import type { AddressSuggestion } from "@/application/ports/address-search-provider";
import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { Separator } from "@/components/ui/separator";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import type { AddressSearchState } from "../utils/address-search-controller";

type AddressSuggestionsProps = {
    state: AddressSearchState;
    onSelect: (suggestion: AddressSuggestion) => void;
    onManualEntry: () => void;
    onRetry: () => void;
    disabled?: boolean;
};

export function AddressSuggestions({
    state,
    onSelect,
    onManualEntry,
    onRetry,
    disabled = false,
}: AddressSuggestionsProps) {
    const { t } = useTranslation();

    const { colors, spacing, radius } =
        useHomeFlowTheme();

    if (
        disabled ||
        state.status === "idle" ||
        state.status === "waiting"
    ) {
        return null;
    }

    return (
        <View
            style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: radius.lg,
                padding: spacing.md,
                gap: spacing.sm,
            }}
        >
            {state.status === "loading" ? (
                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: spacing.sm,
                        minHeight: 44,
                    }}
                >
                    <ActivityIndicator
                        size="small"
                        color={colors.primaryLight}
                    />

                    <AppText
                        variant="bodySmall"
                        tone="textSecondary"
                        accessibilityLiveRegion="polite"
                        style={{ flex: 1 }}
                    >
                        {t("property.addressSearch.searching")}
                    </AppText>
                </View>
            ) : null}

            {state.status === "success" ? (
                <>
                    <AppText
                        variant="overline"
                        tone="textSecondary"
                        accessibilityRole="header"
                    >
                        {t("property.addressSearch.suggestions")}
                    </AppText>

                    {state.suggestions.map((suggestion, index) => (
                        <View key={suggestion.id}>
                            {index > 0 ? <Separator /> : null}

                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={t(
                                    "property.addressSearch.selectSuggestion",
                                    {
                                        address: suggestion.label,
                                    },
                                )}
                                onPress={() => onSelect(suggestion)}
                                style={({ pressed }) => ({
                                    flexDirection: "row",
                                    alignItems: "center",
                                    gap: spacing.md,
                                    paddingVertical: spacing.md,
                                    paddingHorizontal: spacing.xs,
                                    minHeight: 56,
                                    borderRadius: radius.sm,
                                    backgroundColor: pressed
                                        ? colors.primarySoft
                                        : "transparent",
                                })}
                            >
                                <AppIcon
                                    name="mappin.and.ellipse"
                                    size={20}
                                    tone="primaryLight"
                                />

                                <View
                                    style={{
                                        flex: 1,
                                        gap: spacing.xxs,
                                    }}
                                >
                                    <AppText variant="body">
                                        {suggestion.primaryText}
                                    </AppText>

                                    {suggestion.secondaryText ? (
                                        <AppText
                                            variant="caption"
                                            tone="textSecondary"
                                        >
                                            {suggestion.secondaryText}
                                        </AppText>
                                    ) : null}
                                </View>

                                <AppIcon
                                    name="chevron.right"
                                    size={12}
                                    tone="textTertiary"
                                />
                            </Pressable>
                        </View>
                    ))}
                </>
            ) : null}

            {state.status === "empty" ||
                state.status === "error" ? (
                <View
                    style={{
                        gap: spacing.xs,
                        paddingVertical: spacing.sm,
                    }}
                    accessibilityLiveRegion="polite"
                >
                    <AppText variant="body">
                        {state.status === "empty"
                            ? t("property.addressSearch.noResults")
                            : t("property.addressSearch.unavailable")}
                    </AppText>

                    <AppText
                        variant="caption"
                        tone="textSecondary"
                    >
                        {t("property.addressSearch.manualEntryHint")}
                    </AppText>

                    {state.status === "error" ? (
                        <Pressable
                            accessibilityRole="button"
                            onPress={onRetry}
                            style={({ pressed }) => ({
                                alignSelf: "flex-start",
                                justifyContent: "center",
                                minHeight: 44,
                                opacity: pressed ? 0.6 : 1,
                            })}
                        >
                            <AppText
                                variant="bodySmall"
                                tone="primaryLight"
                            >
                                {t("property.addressSearch.retry")}
                            </AppText>
                        </Pressable>
                    ) : null}
                </View>
            ) : null}

            <Separator />

            <Pressable
                accessibilityRole="button"
                onPress={onManualEntry}
                style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: spacing.sm,
                    minHeight: 44,
                    opacity: pressed ? 0.6 : 1,
                })}
            >
                <AppIcon
                    name="pencil"
                    size={16}
                    tone="textSecondary"
                />

                <AppText
                    variant="bodySmall"
                    tone="textSecondary"
                    style={{ flex: 1 }}
                >
                    {t("property.addressSearch.manualEntry")}
                </AppText>
            </Pressable>

            <View
                style={{
                    alignItems: "flex-end",
                    gap: spacing.xs,
                }}
            >
                <Pressable
                    accessibilityRole="link"
                    onPress={() => {
                        void Linking.openURL(
                            "https://www.geoapify.com/",
                        ).catch(() => undefined);
                    }}
                    style={{
                        minHeight: 44,
                        justifyContent: "center",
                    }}
                >
                    <AppText
                        variant="caption"
                        tone="textSecondary"
                        style={{
                            textDecorationLine: "underline",
                        }}
                    >
                        {t("property.addressSearch.attribution")}
                    </AppText>
                </Pressable>

                <Pressable
                    accessibilityRole="link"
                    onPress={() => {
                        void Linking.openURL(
                            "https://www.openstreetmap.org/copyright",
                        ).catch(() => undefined);
                    }}
                    style={{
                        minHeight: 44,
                        justifyContent: "center",
                    }}
                >
                    <AppText
                        variant="caption"
                        tone="textSecondary"
                        style={{
                            textDecorationLine: "underline",
                        }}
                    >
                        {t("property.addressSearch.dataAttribution")}
                    </AppText>
                </Pressable>
            </View>
        </View>
    );
}
