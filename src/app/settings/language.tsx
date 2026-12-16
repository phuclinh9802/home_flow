import { useRef, useState } from "react";

import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import { Separator } from "@/components/ui/separator";

import { LanguageOption } from "@/features/settings/components/language-option";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { useLanguage } from "@/hooks/use-language";

import {
    LANGUAGE_NAMES,
    type LanguagePreference,
} from "@/localization/types";

export default function LanguageScreen() {
    const router = useRouter();
    const { t } = useTranslation();
    const { spacing } = useHomeFlowTheme();

    const {
        preference,
        setPreference,
        isChangingLanguage,
    } = useLanguage();

    const [pendingPreference, setPendingPreference] =
        useState<LanguagePreference | null>(null);

    const [hasError, setHasError] =
        useState(false);

    const operationInProgress = useRef(false);

    const isBusy =
        isChangingLanguage ||
        pendingPreference !== null;

    async function handleSelect(
        next: LanguagePreference,
    ): Promise<void> {
        if (
            operationInProgress.current ||
            isChangingLanguage ||
            next === preference
        ) {
            return;
        }

        operationInProgress.current = true;

        setHasError(false);
        setPendingPreference(next);

        try {
            await setPreference(next);
        } catch (error) {
            if (__DEV__) {
                console.warn(
                    "[HomeFlow] Language change failed",
                    error,
                );
            }

            setHasError(true);
        } finally {
            operationInProgress.current = false;
            setPendingPreference(null);
        }
    }

    function handleBack(): void {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace("/settings/preferences");
        }
    }

    return (
        <Screen layout="stack">
            <View style={{ gap: spacing.section }}>
                <AppButton
                    label={`‹ ${t("settings.title")}`}
                    variant="ghost"
                    size="small"
                    disabled={isBusy}
                    onPress={handleBack}
                    style={{ alignSelf: "flex-start" }}
                />

                <View style={{ gap: spacing.xs }}>
                    <AppText
                        variant="h1"
                        accessibilityRole="header"
                    >
                        {t("settings.language")}
                    </AppText>

                    <AppText tone="textSecondary">
                        {t("settings.languageDescription")}
                    </AppText>
                </View>

                <Card>
                    <LanguageOption
                        title={t("settings.systemLanguage")}
                        subtitle={t(
                            "settings.systemLanguageDescription",
                        )}
                        icon="iphone"
                        selected={preference === "system"}
                        disabled={isBusy}
                        loading={pendingPreference === "system"}
                        onPress={() => {
                            void handleSelect("system");
                        }}
                    />

                    <Separator />

                    <LanguageOption
                        title={LANGUAGE_NAMES.en}
                        subtitle={t(
                            "settings.englishDescription",
                        )}
                        icon="globe"
                        selected={preference === "en"}
                        disabled={isBusy}
                        loading={pendingPreference === "en"}
                        onPress={() => {
                            void handleSelect("en");
                        }}
                    />

                    <Separator />

                    <LanguageOption
                        title={LANGUAGE_NAMES.vi}
                        subtitle={t(
                            "settings.vietnameseDescription",
                        )}
                        icon="globe"
                        selected={preference === "vi"}
                        disabled={isBusy}
                        loading={pendingPreference === "vi"}
                        onPress={() => {
                            void handleSelect("vi");
                        }}
                    />
                </Card>

                {isBusy ? (
                    <AppText
                        variant="caption"
                        tone="textSecondary"
                        accessibilityLiveRegion="polite"
                    >
                        {t("settings.changingLanguage")}
                    </AppText>
                ) : null}

                {hasError ? (
                    <AppText
                        tone="error"
                        accessibilityRole="alert"
                    >
                        {t("settings.languageChangeError")}
                    </AppText>
                ) : null}

                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "flex-start",
                        gap: spacing.sm,
                    }}
                >
                    <AppIcon
                        name="info.circle"
                        size={16}
                        tone="textSecondary"
                    />

                    <AppText
                        variant="caption"
                        tone="textSecondary"
                        style={{ flex: 1 }}
                    >
                        {t("settings.languageDataNotice")}
                    </AppText>
                </View>
            </View>
        </Screen>
    );
}