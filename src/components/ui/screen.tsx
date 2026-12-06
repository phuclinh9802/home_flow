
import type { ReactNode } from "react";
import {
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type ScreenProps = {
  children: ReactNode;
  scrollable?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  scrollable = true,
  style,
}: ScreenProps) {
  const { colors, spacing } = useHomeFlowTheme();

  const contentStyle: ViewStyle = {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl + 48
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
    >
      {scrollable ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={[
            contentStyle,
            style,
          ]}
        >
          {children}
        </ScrollView>
      ) : (
        <View
          style={[
            { flex: 1 },
            contentStyle,
            style,
          ]}
        >
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}
