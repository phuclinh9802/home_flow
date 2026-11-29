
import { useColorScheme } from "react-native";

import {
    HomeFlowRadius,
    HomeFlowSpacing,
    HomeFlowThemes,
    HomeFlowTypography,
    type ThemeMode,
} from "@/constants/homeflow-theme";

export function useHomeFlowTheme() {
  const systemScheme = useColorScheme();

  const mode: ThemeMode =
    systemScheme === "dark" ? "dark" : "light";

  return {
    mode,
    isDark: mode === "dark",
    colors: HomeFlowThemes[mode],
    spacing: HomeFlowSpacing,
    radius: HomeFlowRadius,
    typography: HomeFlowTypography,
  };
}
