
import type { TextStyle } from "react-native";

export type ThemeMode = "light" | "dark";

export type HomeFlowPalette = {
  primary: string;
  primaryLight: string;
  primarySoft: string;

  background: string;
  surface: string;
  surfaceSecondary: string;
  surfaceElevated: string;

  border: string;
  separator: string;

  accent: string;
  accentSoft: string;

  text: string;
  textSecondary: string;
  textTertiary: string;

  onPrimary: string;
  onPrimaryMuted: string;

  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  error: string;
  errorSoft: string;

  chartPrimary: string;
  chartSecondary: string;
  chartGrid: string;
  chartFill: string;

  overlay: string;
};

export const HomeFlowThemes = {
  light: {
    primary: "#203E36",
    primaryLight: "#416B5B",
    primarySoft: "#E5EBE2",

    background: "#FAFAF7",
    surface: "#FFFFFF",
    surfaceSecondary: "#F0F2ED",
    surfaceElevated: "#FFFFFF",

    border: "#DDE2DA",
    separator: "#E7EAE4",

    accent: "#B99A61",
    accentSoft: "#F1EBDD",

    text: "#192820",
    textSecondary: "#626D65",
    textTertiary: "#69756D",

    onPrimary: "#FFFFFF",
    onPrimaryMuted: "#D5E0D7",

    success: "#36734D",
    successSoft: "#E5F0E7",
    warning: "#95601E",
    warningSoft: "#F6EDDC",
    error: "#B54B42",
    errorSoft: "#F8E9E6",

    chartPrimary: "#36734D",
    chartSecondary: "#B99A61",
    chartGrid: "#E7EAE4",
    chartFill: "rgba(54, 115, 77, 0.08)",

    overlay: "rgba(15, 25, 20, 0.40)",
  },

  dark: {
    primary: "#29483D",
    primaryLight: "#8CB6A1",
    primarySoft: "#30463B",

    background: "#111916",
    surface: "#1B2721",
    surfaceSecondary: "#25332C",
    surfaceElevated: "#293830",

    border: "#36453D",
    separator: "#2D3A33",

    accent: "#D2B77E",
    accentSoft: "#393326",

    text: "#F1EEE5",
    textSecondary: "#ABB8AE",
    textTertiary: "#8F9E94",

    onPrimary: "#FFFFFF",
    onPrimaryMuted: "#D5E0D7",

    success: "#8FC99D",
    successSoft: "#263E2F",
    warning: "#E5BC78",
    warningSoft: "#403524",
    error: "#F09B91",
    errorSoft: "#422D2A",

    chartPrimary: "#8FC99D",
    chartSecondary: "#D2B77E",
    chartGrid: "#2D3A33",
    chartFill: "rgba(143, 201, 157, 0.08)",

    overlay: "rgba(0, 0, 0, 0.60)",
  },
} as const satisfies Record<ThemeMode, HomeFlowPalette>;

export const HomeFlowSpacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  section: 28,
  screen: 20,
} as const;

export const HomeFlowRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  card: 20,
  xl: 24,
  sheet: 28,
  full: 999,
} as const;


export const HomeFlowTypography = {
  display: {
    fontSize: 36,
    fontWeight: "600",
    lineHeight: 44,
    letterSpacing: -1.4,
    fontVariant: ["tabular-nums"],
  },

  currencyInput: {
    fontSize: 22,
    fontWeight: "400",
    lineHeight: 30,
    letterSpacing: -0.3,
    fontVariant: ["tabular-nums"],
  },

  financial: {
    fontSize: 30,
    fontWeight: "600",
    lineHeight: 38,
    letterSpacing: -1.0,
    fontVariant: ["tabular-nums"],
  },

  h1: {
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 36,
    letterSpacing: -0.9,
  },

  h2: {
    fontSize: 23,
    fontWeight: "600",
    lineHeight: 30,
    letterSpacing: -0.6,
  },

  h3: {
    fontSize: 19,
    fontWeight: "600",
    lineHeight: 25,
    letterSpacing: -0.4,
  },

  metric: {
    fontSize: 21,
    fontWeight: "600",
    lineHeight: 28,
    letterSpacing: -0.5,
    fontVariant: ["tabular-nums"],
  },

  amount: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
    letterSpacing: -0.2,
    fontVariant: ["tabular-nums"],
  },

  body: {
    fontSize: 16,
    fontWeight: "400",
    lineHeight: 24,
  },

  bodySmall: {
    fontSize: 14,
    fontWeight: "400",
    lineHeight: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },

  caption: {
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 18,
  },

  overline: {
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },

  micro: {
    fontSize: 11,
    fontWeight: "400",
    lineHeight: 15,
  },
} satisfies Record<string, TextStyle>;
