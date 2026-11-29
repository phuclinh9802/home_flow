
import {
    Text,
    type TextProps,
} from "react-native";

import {
    HomeFlowTypography,
    type HomeFlowPalette,
} from "@/constants/homeflow-theme";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type AppTextProps = TextProps & {
  variant?: keyof typeof HomeFlowTypography;
  tone?: keyof HomeFlowPalette;
};

export function AppText({
  variant = "body",
  tone = "text",
  style,
  ...props
}: AppTextProps) {
  const { colors, typography } = useHomeFlowTheme();

  const { fontSize, fontWeight } = typography[variant];

  return (
    <Text
      {...props}
      style={[
        {
          fontSize,
          fontWeight,
          color: colors[tone],
          fontVariant:
            variant === "display"
              ? ["tabular-nums"]
              : undefined,
        },
        style,
      ]}
    />
  );
}
