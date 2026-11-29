
export type ThemeMode = "light" | "dark";

export type HomeFlowPalette = {
  primary: string;
  primaryLight: string;
  primarySoft: string;

  background: string;
  surface: string;
  surfaceSecondary: string;
  border: string;

  accent: string;
  text: string;
  textSecondary: string;

  onPrimary: string;
  onPrimaryMuted: string;

  success: string;
  warning: string;
  error: string;
};

export const HomeFlowThemes = {
  light: {
    primary: "#203E36",
    primaryLight: "#416B5B",
    primarySoft: "#E0E8DD",

    background: "#F5F1E8",
    surface: "#FFFCF6",
    surfaceSecondary: "#EDE7DC",
    border: "#E1DACD",

    accent: "#B99A61",
    text: "#203E36",
    textSecondary: "#626D65",

    onPrimary: "#FFFFFF",
    onPrimaryMuted: "#D5E0D7",

    success: "#36734D",
    warning: "#95601E",
    error: "#B54B42",
  },

  dark: {
    primary: "#29483D",
    primaryLight: "#8CB6A1",
    primarySoft: "#30463B",

    background: "#141C19",
    surface: "#202C27",
    surfaceSecondary: "#293830",
    border: "#36453D",

    accent: "#D2B77E",
    text: "#F1EEE5",
    textSecondary: "#ABB8AE",

    onPrimary: "#FFFFFF",
    onPrimaryMuted: "#D5E0D7",

    success: "#8FC99D",
    warning: "#E5BC78",
    error: "#F09B91",
  },
} as const satisfies Record<ThemeMode, HomeFlowPalette>;

export const HomeFlowSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const HomeFlowRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  card: 20,
  xl: 24,
  full: 999,
} as const;

export const HomeFlowTypography = {
  display: {
    fontSize: 42,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  h1: {
    fontSize: 36,
    fontWeight: "700",
  },
  h2: {
    fontSize: 24,
    fontWeight: "600",
  },
  h3: {
    fontSize: 20,
    fontWeight: "600",
  },
  body: {
    fontSize: 16,
    fontWeight: "400",
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
  },
  caption: {
    fontSize: 13,
    fontWeight: "400",
  },
} as const;
