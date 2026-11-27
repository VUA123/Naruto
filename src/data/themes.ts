export interface VillageTheme {
  name: string;
  symbol: string;
  color: string;
  secondary: string;
}

export const VILLAGE_THEMES: VillageTheme[] = [
  { name: "Leaf", symbol: "🍃", color: "#ff7a18", secondary: "#ffb347" },
  { name: "Sand", symbol: "⏳", color: "#d97706", secondary: "#f59e0b" },
  { name: "Mist", symbol: "🌊", color: "#3b82f6", secondary: "#60a5fa" },
  { name: "Cloud", symbol: "⚡", color: "#a78bfa", secondary: "#c084fc" },
  { name: "Stone", symbol: "🪨", color: "#8b5a2b", secondary: "#d6d3d1" },
];
