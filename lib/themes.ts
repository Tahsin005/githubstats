export interface CardTheme {
  background: string;
  border: string;
  stroke: string;
  sideNums: string;
  ring: string;
  fire: string;
  currStreakNum: string;
  currStreakLabel: string;
  labels: string;
  dates: string;
}

export const THEMES: Record<string, CardTheme> = {
  default: {
    background: "#141321",
    border: "#202738",
    stroke: "#232b3b",
    sideNums: "#4f98f7",
    ring: "#4f98f7",
    fire: "#4f98f7",
    currStreakNum: "#b692fe",
    currStreakLabel: "#a78bfa",
    labels: "#798fa6",
    dates: "#4ade80",
  },
  liquid_glass: {
    background: "#0e0d1b",
    border: "#4c3b6d",
    stroke: "#2a2244",
    sideNums: "#c04dee",
    ring: "#8b32e8",
    fire: "#8b32e8",
    currStreakNum: "#caa3fc",
    currStreakLabel: "#c04dee",
    labels: "#8b88a4",
    dates: "#0eb877",
  },
  dark: {
    background: "#0f141c",
    border: "#1f2937",
    stroke: "#1f2937",
    sideNums: "#38bdf8",
    ring: "#38bdf8",
    fire: "#38bdf8",
    currStreakNum: "#c084fc",
    currStreakLabel: "#a855f7",
    labels: "#94a3b8",
    dates: "#34d399",
  },
  tokyonight: {
    background: "#1a1b26",
    border: "#24283b",
    stroke: "#292e42",
    sideNums: "#7aa2f7",
    ring: "#bb9af7",
    fire: "#ff9e64",
    currStreakNum: "#bb9af7",
    currStreakLabel: "#bb9af7",
    labels: "#787c99",
    dates: "#73daca",
  },
  dracula: {
    background: "#282a36",
    border: "#44475a",
    stroke: "#44475a",
    sideNums: "#8be9fd",
    ring: "#bd93f9",
    fire: "#ff5555",
    currStreakNum: "#ff79c6",
    currStreakLabel: "#bd93f9",
    labels: "#6272a4",
    dates: "#50fa7b",
  },
  github_dark: {
    background: "#0d1117",
    border: "#30363d",
    stroke: "#21262d",
    sideNums: "#58a6ff",
    ring: "#3fb950",
    fire: "#f78166",
    currStreakNum: "#58a6ff",
    currStreakLabel: "#bc8cff",
    labels: "#8b949e",
    dates: "#3fb950",
  },
  radical: {
    background: "#141321",
    border: "#202738",
    stroke: "#202738",
    sideNums: "#fe428e",
    ring: "#f8d847",
    fire: "#f8d847",
    currStreakNum: "#a9fef7",
    currStreakLabel: "#fe428e",
    labels: "#a9fef7",
    dates: "#f8d847",
  },
  nord: {
    background: "#2e3440",
    border: "#4c566a",
    stroke: "#434c5e",
    sideNums: "#88c0d0",
    ring: "#81a1c1",
    fire: "#d08770",
    currStreakNum: "#ebcb8b",
    currStreakLabel: "#88c0d0",
    labels: "#d8dee9",
    dates: "#a3be8c",
  },
  light: {
    background: "#ffffff",
    border: "#e1e4e8",
    stroke: "#e1e4e8",
    sideNums: "#0366d6",
    ring: "#d73a49",
    fire: "#d73a49",
    currStreakNum: "#6f42c1",
    currStreakLabel: "#6f42c1",
    labels: "#586069",
    dates: "#28a745",
  },
};

export function resolveTheme(
  themeName = "default",
  customOverrides: Partial<CardTheme> = {}
): CardTheme {
  const baseTheme = THEMES[themeName.toLowerCase()] || THEMES.default;
  return {
    ...baseTheme,
    ...Object.fromEntries(
      Object.entries(customOverrides).filter(([, v]) => v !== undefined && v !== "")
    ),
  };
}
