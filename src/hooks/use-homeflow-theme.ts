
import {
    HomeFlowRadius,
    HomeFlowSpacing,
    HomeFlowThemes,
    HomeFlowTypography,
    type ThemeMode,
} from "@/constants/homeflow-theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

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
