
import {
    SymbolView,
    type SymbolViewProps,
} from "expo-symbols";

import type { HomeFlowPalette } from "@/constants/homeflow-theme";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type AppIconProps = {
  name: SymbolViewProps["name"];
  size?: number;
  tone?: keyof HomeFlowPalette;
};

export function AppIcon({
  name,
  size = 20,
  tone = "text",
}: AppIconProps) {
  const { colors } = useHomeFlowTheme();

  return (
    <SymbolView
      name={name}
      tintColor={colors[tone]}
      resizeMode="scaleAspectFit"
      style={{
        width: size,
        height: size,
      }}
    />
  );
}
