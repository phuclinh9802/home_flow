import { useEffect, useRef, useState } from "react";

import { AppText, type AppTextProps } from "@/components/ui/app-text";
import { useFormatters } from "@/localization/formatting";
import { useReducedMotion } from "react-native-reanimated";

import { HomeFlowMotion } from "@/constants/homeflow-motion";

import {
  fromCents,
  toCents,
  type Money
} from "@/domain/value-objects/money";

type AnimatedMoneyProps = Omit<AppTextProps, "children"> & {
  amount: Money;
  duration?: number;
  animated?: boolean;
};

export function AnimatedMoney({
  amount,
  duration = HomeFlowMotion.duration.counter,
  animated = true,
  style,
  ...textProps
}: AnimatedMoneyProps) {
  const reduceMotion = useReducedMotion();
  const { formatMoney } = useFormatters();
  const target = toCents(amount);

  const [displayedCents, setDisplayedCents] = useState(target);

  const currentCents = useRef(target);

  useEffect(() => {
    const startValue = currentCents.current;

    if (!animated || reduceMotion || duration <= 0 || startValue === target) {
      currentCents.current = target;
      setDisplayedCents(target);
      return;
    }

    let frameId: number;
    let startTime: number | null = null;

    function update(timestamp: number): void {
      if (startTime === null) {
        startTime = timestamp;
      }

      const progress = Math.min((timestamp - startTime) / duration, 1);

      const easedProgress = 1 - Math.pow(1 - progress, 3);

      const interpolated =
        progress === 1
          ? target
          : Math.round(startValue + (target - startValue) * easedProgress);

      currentCents.current = interpolated;
      setDisplayedCents(interpolated);

      if (progress < 1) {
        frameId = requestAnimationFrame(update);
      }
    }

    frameId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [target, duration, animated, reduceMotion]);

  return (
    <AppText
      {...textProps}
      accessibilityLabel={formatMoney(amount)}
      style={[{ fontVariant: ["tabular-nums"] }, style]}
    >
      {formatMoney(
        fromCents(animated && !reduceMotion ? displayedCents : target),
      )}
    </AppText>
  );
}
