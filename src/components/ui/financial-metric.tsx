
import {
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { AnimatedMoney } from "@/components/motion/animated-money";

import type { Money } from "@/domain/value-objects/money";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { AppText } from "./app-text";

type FinancialMetricProps = {
  label: string;
  amount: Money;
  size?: "hero" | "large" | "compact";
  tone?: "text" | "success" | "warning" | "error";
  description?: string;
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
};

const typographyBySize = {
  hero: "display",
  large: "financial",
  compact: "metric",
} as const;

export function FinancialMetric({
  label,
  amount,
  size = "compact",
  tone = "text",
  description,
  animated = true,
  style,
}: FinancialMetricProps) {
  const { spacing } = useHomeFlowTheme();

  return (
    <View
      style={[
        { gap: spacing.xxs },
        style,
      ]}
    >
      <AppText
        variant={
          size === "hero"
            ? "overline"
            : "caption"
        }
        tone="textSecondary"
      >
        {label}
      </AppText>

      <AnimatedMoney
        amount={amount}
        variant={typographyBySize[size]}
        tone={tone}
        animated={animated}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        numberOfLines={1}
      />

      {description ? (
        <AppText
          variant="caption"
          tone="textSecondary"
        >
          {description}
        </AppText>
      ) : null}
    </View>
  );
}
