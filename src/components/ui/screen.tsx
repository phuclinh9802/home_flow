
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
  horizontalPadding?: boolean;
  topPadding?: boolean;
  bottomPadding?: number;
  style?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  scrollable = true,
  horizontalPadding = true,
  topPadding = true,
  bottomPadding,
  style,
}: ScreenProps) {
  const { colors, spacing } = useHomeFlowTheme();

  const contentStyle: ViewStyle = {
    paddingHorizontal: horizontalPadding
      ? spacing.screen
      : 0,
    paddingTop: topPadding
      ? spacing.md
      : 0,
    paddingBottom:
      bottomPadding ?? spacing.xxxl + 48,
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
