import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { FormError } from "@/components/ui/form-error";
import { Screen } from "@/components/ui/screen";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";

export function PropertyLoadError() {
  const { t } = useTranslation();
  const { spacing } = useHomeFlowTheme();
  const { state, reload } = useProperty();

  if (state.status !== "error") {
    return null;
  }

  return (
    <Screen scrollable={false}>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          gap: spacing.lg,
        }}
      >
        <AppText variant="h1">{t("property.loadError")}</AppText>

        <FormError message={t(state.message)} />

        <AppButton
          label={t("common.retry")}
          onPress={() => {
            void reload();
          }}
        />
      </View>
    </Screen>
  );
}
