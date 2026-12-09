
import { Text, type TextProps } from "react-native";

import {
  HomeFlowTypography,
  type HomeFlowPalette,
} from "@/constants/homeflow-theme";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

export type AppTextProps = TextProps & {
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

  return (
    <Text
      {...props}
      style={[
        typography[variant],
        {
          color: colors[tone],
        },
        style,
      ]}
    />
  );
}
