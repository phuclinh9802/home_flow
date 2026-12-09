
import {
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import { AppText } from "./app-text";

import {
    formatMoney,
    type Money,
} from "@/domain/value-objects/money";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type FinancialMetricProps = {
  label: string;
  amount: Money;
  size?: "hero" | "large" | "compact";
  tone?: "text" | "success" | "warning" | "error";
  description?: string;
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
  style,
}: FinancialMetricProps) {
  const { spacing } = useHomeFlowTheme();

  return (
    <View
      style={[
        {
          gap: spacing.xxs,
        },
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

      <AppText
        variant={typographyBySize[size]}
        tone={tone}
      >
        {formatMoney(amount)}
      </AppText>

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
