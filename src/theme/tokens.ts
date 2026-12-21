export type ThemeId = "dark" | "natural" | "editorial" | "deep";

export interface ThemePalette {
  background: string;
  surface: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  invertedBackground: string;
  invertedText: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  statusBarStyle: "light" | "dark";
  colors: ThemePalette;
}

export const themes: Record<ThemeId, ThemeDefinition> = {
  dark: {
    id: "dark",
    name: "Dark / Nothing-inspired",
    description: "Bold and techy",
    statusBarStyle: "light",
    colors: {
      background: "#171717",
      surface: "#212121",
      border: "#2E2E2E",
      textPrimary: "#F5F5F5",
      textSecondary: "#B0B0B0",
      textMuted: "#787878",
      accent: "#CCFF00",
      invertedBackground: "#F5F5F5",
      invertedText: "#171717",
    },
  },
  natural: {
    id: "natural",
    name: "Natural / Organic",
    description: "Calm and organic",
    statusBarStyle: "dark",
    colors: {
      background: "#E9E8E2",
      surface: "#DFDDD5",
      border: "#CECCC2",
      textPrimary: "#26302B",
      textSecondary: "#4D5952",
      textMuted: "#6E7870",
      accent: "#667C69",
      invertedBackground: "#26302B",
      invertedText: "#E9E8E2",
    },
  },
  editorial: {
    id: "editorial",
    name: "Editorial / Analog",
    description: "Warm and distinctive",
    statusBarStyle: "dark",
    colors: {
      background: "#F7F5F0",
      surface: "#ECE9E2",
      border: "#DCD8CE",
      textPrimary: "#242424",
      textSecondary: "#57534E",
      textMuted: "#7A756E",
      accent: "#B56B50",
      invertedBackground: "#242424",
      invertedText: "#F7F5F0",
    },
  },
  deep: {
    id: "deep",
    name: "Deep / Atmospheric",
    description: "Quiet and premium",
    statusBarStyle: "light",
    colors: {
      background: "#101820",
      surface: "#18232E",
      border: "#243342",
      textPrimary: "#F1F1E8",
      textSecondary: "#B8C3C8",
      textMuted: "#768792",
      accent: "#A8B9C1",
      invertedBackground: "#F1F1E8",
      invertedText: "#101820",
    },
  },
};

export const themeList: ThemeDefinition[] = [
  themes.dark,
  themes.natural,
  themes.editorial,
  themes.deep,
];

export const colors = themes.dark.colors;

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
