import { View } from "react-native";

import { AppText } from "@/components/ui/app-text";
import { Screen } from "@/components/ui/screen";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type ScreenPlaceholderProps = {
  title: string;
  description: string;
};

export function ScreenPlaceholder({
  title,
  description,
}: ScreenPlaceholderProps) {
  const { spacing } = useHomeFlowTheme();

  return (
    <Screen>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="h1">{title}</AppText>

        <AppText variant="body" tone="textSecondary">
          {description}
        </AppText>
      </View>
    </Screen>
  );
}