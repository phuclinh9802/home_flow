
import type { ReactNode } from "react";

import {
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import Animated, {
    Easing,
    FadeInDown,
    ReduceMotion,
} from "react-native-reanimated";

import { HomeFlowMotion } from "@/constants/homeflow-motion";

type AnimatedPageProps = {
  children: ReactNode;
  duration?: number;
  distance?: number;
  enabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AnimatedPage({
  children,
  duration = HomeFlowMotion.duration.page,
  distance = HomeFlowMotion.distance.small,
  enabled = false,
  style,
}: AnimatedPageProps) {
  if (!enabled) {
    return (
      <View style={[{ flex: 1 }, style]}>
        {children}
      </View>
    );
  }

  const entering = FadeInDown
    .duration(duration)
    .easing(Easing.out(Easing.cubic))
    .withInitialValues({
      opacity: 0,
      transform: [{ translateY: distance }],
    })
    .reduceMotion(ReduceMotion.System);

  return (
    <Animated.View
      entering={entering}
      style={[{ flex: 1 }, style]}
    >
      {children}
    </Animated.View>
  );
}
