import { View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { FormError } from "@/components/ui/form-error";
import { Screen } from "@/components/ui/screen";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";

export function PropertyLoadError() {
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
        <AppText variant="h1">
          Unable to load HomeFlow
        </AppText>

        <FormError message={state.message} />

        <AppButton
          label="Try again"
          onPress={() => {
            void reload();
          }}
        />
      </View>
    </Screen>
  );
}
