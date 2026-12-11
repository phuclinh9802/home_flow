
import {
  useState,
  type ReactNode,
} from "react";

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
import { useStartup } from "@/hooks/use-startup";

type AnimatedEntranceProps = {
  children: ReactNode;
  index?: number;
  duration?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
};

export function AnimatedEntrance({
  children,
  index = 0,
  duration = HomeFlowMotion.duration.entrance,
  distance = HomeFlowMotion.distance.medium,
  style,
}: AnimatedEntranceProps) {
  const { isRevealed } = useStartup();

  const [shouldAnimate] = useState(() => !isRevealed);

  const entering = FadeInDown
    .duration(duration)
    .delay(index * HomeFlowMotion.stagger.normal)
    .easing(Easing.out(Easing.cubic))
    .withInitialValues({
      opacity: 0,
      transform: [{ translateY: distance }],
    })
    .reduceMotion(ReduceMotion.System);

  return (
    <View style={style}>
      {isRevealed ? (
        <Animated.View
          entering={
            shouldAnimate
              ? entering
              : undefined
          }
          style={{ flexGrow: 1 }}
        >
          {children}
        </Animated.View>
      ) : null}
    </View>
  );
}
