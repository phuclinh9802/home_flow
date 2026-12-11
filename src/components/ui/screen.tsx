
import type { ReactNode } from "react";

import {
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import { AnimatedPage } from "@/components/motion/animated-page";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type ScreenProps = {
  children: ReactNode;
  layout?: "tab" | "stack";
  scrollable?: boolean;
  horizontalPadding?: boolean;
  topPadding?: boolean;
  bottomPadding?: number;
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  layout = "tab",
  scrollable = true,
  horizontalPadding = true,
  topPadding = true,
  bottomPadding,
  animated,
  style,
}: ScreenProps) {
  const { colors, spacing } =
    useHomeFlowTheme();

  const isStack = layout === "stack";
  const shouldAnimate = animated ?? false;

  const contentStyle: ViewStyle = {
    paddingHorizontal: horizontalPadding
      ? spacing.screen
      : 0,

    paddingTop: topPadding
      ? spacing.md
      : 0,

    paddingBottom:
      bottomPadding ?? spacing.xl,
  };

  return (
    <SafeAreaView
      edges={
        isStack
          ? ["top", "bottom"]
          : ["top"]
      }
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
    >
      <AnimatedPage enabled={shouldAnimate}>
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
      </AnimatedPage>
    </SafeAreaView>
  );
}
