
import { useEffect } from "react";

import {
    Pressable,
    type PressableProps,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import Animated, {
    Easing,
    ReduceMotion,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";

import { HomeFlowMotion } from "@/constants/homeflow-motion";

const AnimatedPressable =
  Animated.createAnimatedComponent(Pressable);

type MotionPressableProps = Omit<
  PressableProps,
  "style"
> & {
  style?: StyleProp<ViewStyle>;
  pressedScale?: number;
};

export function MotionPressable({
  children,
  style,
  disabled = false,
  pressedScale = HomeFlowMotion.scale.cardPressed,
  onPressIn,
  onPressOut,
  ...props
}: MotionPressableProps) {
  const scale = useSharedValue<number>(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  useEffect(() => {
    if (disabled) {
      scale.set(1);
    }
  }, [disabled, scale]);

  return (
    <AnimatedPressable
      {...props}
      disabled={disabled}
      onPressIn={(event) => {
        if (!disabled) {
          scale.set(
            withTiming(pressedScale, {
              duration: HomeFlowMotion.duration.fast,
              easing: Easing.out(Easing.cubic),
              reduceMotion: ReduceMotion.System,
            }),
          );
        }

        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        scale.set(
          withSpring(1, {
            ...HomeFlowMotion.spring.responsive,
            reduceMotion: ReduceMotion.System,
          }),
        );

        onPressOut?.(event);
      }}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
