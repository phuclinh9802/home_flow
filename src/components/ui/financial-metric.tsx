import { View, type StyleProp, type ViewStyle } from "react-native";

import { AnimatedMoney } from "@/components/motion/animated-money";

import type { Money } from "@/domain/value-objects/money";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useFormatters } from "@/localization/formatting";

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
  const { formatMoney } = useFormatters();

  return (
    <View style={[{ gap: spacing.xxs }, style]}>
      <AppText
        variant={size === "hero" ? "overline" : "caption"}
        tone="textSecondary"
      >
        {label}
      </AppText>

      {animated ? (
        <AnimatedMoney
          amount={amount}
          variant={typographyBySize[size]}
          tone={tone}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          numberOfLines={1}
        />
      ) : (
        <AppText
          variant={typographyBySize[size]}
          tone={tone}
          accessibilityLabel={formatMoney(amount)}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          numberOfLines={1}
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {formatMoney(amount)}
        </AppText>
      )}

      {description ? (
        <AppText variant="caption" tone="textSecondary">
          {description}
        </AppText>
      ) : null}
    </View>
  );
}
