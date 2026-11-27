export interface VillageTheme {
  name: string;
  sigil: string;
  color: string;
  secondary: string;
}

export const VILLAGE_THEMES: VillageTheme[] = [
  { name: "Leaf", sigil: "leaf", color: "#ff7a18", secondary: "#ffb347" },
  { name: "Sand", sigil: "sand", color: "#d97706", secondary: "#f59e0b" },
  { name: "Mist", sigil: "mist", color: "#3b82f6", secondary: "#60a5fa" },
  { name: "Cloud", sigil: "cloud", color: "#a78bfa", secondary: "#c084fc" },
  { name: "Stone", sigil: "stone", color: "#8b5a2b", secondary: "#d6d3d1" },
];

export const VILLAGE_THEME_STORAGE_KEY = "ninja-village-theme";
export const VILLAGE_THEME_EVENT = "village-theme-change";

export function getVillageTheme(name?: string | null): VillageTheme {
  return VILLAGE_THEMES.find((theme) => theme.name === name) ?? VILLAGE_THEMES[0];
}

/** Converts a hex color to an "r, g, b" triplet for rgb(var(--accent-rgb) / a). */
export function hexToRgbTriplet(hex: string): string {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const number = Number.parseInt(full, 16);
  if (Number.isNaN(number)) return "255, 122, 24";
  return `${(number >> 16) & 255}, ${(number >> 8) & 255}, ${number & 255}`;
}
