export const colors = {
  background: "#0A0A0A",
  surface: "#141414",
  border: "#242424",
  textPrimary: "#F5F5F5",
  textSecondary: "#9E9E9E",
  textMuted: "#6B6B6B",
  invertedBackground: "#F5F5F5",
  invertedText: "#0A0A0A",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const typography = {
  clock: {
    fontSize: 56,
    fontWeight: "300" as const,
    letterSpacing: -1.5,
  },
  title: {
    fontSize: 28,
    fontWeight: "400" as const,
    letterSpacing: -0.5,
  },
  appItem: {
    fontSize: 22,
    fontWeight: "400" as const,
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 15,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    fontWeight: "400" as const,
    letterSpacing: 0.4,
  },
} as const;
