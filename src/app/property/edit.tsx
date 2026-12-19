import { useRouter } from "expo-router";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { Screen } from "@/components/ui/screen";

import { PropertyEditForm } from "@/features/property/components/property-edit-form";
import { PropertyLoading } from "@/features/property/components/property-loading";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";
import { useTranslation } from "react-i18next";

import { View } from "react-native";

export default function EditPropertyScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { spacing } = useHomeFlowTheme();

  const { state, clearSaveError, isSaving } = useProperty();

  function handleClose(): void {
    if (isSaving) {
      return;
    }

    clearSaveError();

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  }

  if (state.status === "loading") {
    return <PropertyLoading />;
  }

  if (state.status !== "ready") {
    return (
      <Screen layout="stack">
        <View style={{ gap: spacing.lg }}>
          <AppText variant="h1">{t("property.unavailable")}</AppText>

          <AppText variant="body" tone="textSecondary">
            {t("property.unavailableDescription")}
          </AppText>

          <AppButton
            label={t("property.returnHome")}
            shape="pill"
            onPress={handleClose}
          />
        </View>
      </Screen>
    );
  }

  return (
    <PropertyEditForm
      key={state.property.id}
      property={state.property}
      onClose={() => {
        clearSaveError();

        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace("/");
        }
      }}
    />
  );
}
