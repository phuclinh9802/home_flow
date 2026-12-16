import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";

import { SettingsRow } from "@/features/settings/components/settings-row";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { useLanguage } from "@/hooks/use-language";

import { LANGUAGE_NAMES } from "@/localization/types";

export default function SettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { spacing } = useHomeFlowTheme();
  const { preference } = useLanguage();

  const languageLabel =
    preference === "system"
      ? t("settings.systemLanguage")
      : LANGUAGE_NAMES[preference];

  function handleBack(): void {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  }

  return (
    <Screen layout="stack">
      <View style={{ gap: spacing.section }}>
        <AppButton
          label={`‹ ${t("common.back")}`}
          variant="ghost"
          size="small"
          onPress={handleBack}
          style={{ alignSelf: "flex-start" }}
        />

        <View style={{ gap: spacing.xs }}>
          <AppText
            variant="h1"
            accessibilityRole="header"
          >
            {t("settings.title")}
          </AppText>

          <AppText tone="textSecondary">
            {t("settings.subtitle")}
          </AppText>
        </View>

        <View style={{ gap: spacing.sm }}>
          <AppText
            variant="overline"
            tone="textSecondary"
          >
            {t("settings.preferences")}
          </AppText>

          <Card>
            <SettingsRow
              title={t("settings.language")}
              subtitle={languageLabel}
              icon="globe"
              onPress={() => {
                router.push("/settings/language");
              }}
            />
          </Card>
        </View>

        <View style={{ gap: spacing.sm }}>
          <AppText
            variant="overline"
            tone="textSecondary"
          >
            {t("settings.about")}
          </AppText>

          <Card>
            <SettingsRow
              title="HomeFlow"
              subtitle="Modern Estate"
              icon="house"
            />
          </Card>
        </View>
      </View>
    </Screen>
  );
}