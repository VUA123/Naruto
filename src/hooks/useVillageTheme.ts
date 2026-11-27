import { useEffect, useState } from "react";
import {
  getVillageTheme,
  hexToRgbTriplet,
  VILLAGE_THEME_EVENT,
  VILLAGE_THEME_STORAGE_KEY,
} from "../data/themes";
import type { VillageTheme } from "../data/themes";

/** Reads the active village theme and follows changes made in the navbar. */
export default function useVillageTheme(): VillageTheme {
  const [theme, setTheme] = useState<VillageTheme>(() => {
    try {
      return getVillageTheme(localStorage.getItem(VILLAGE_THEME_STORAGE_KEY));
    } catch {
      return getVillageTheme();
    }
  });

  useEffect(() => {
    const sync = () => {
      try {
        setTheme(getVillageTheme(localStorage.getItem(VILLAGE_THEME_STORAGE_KEY)));
      } catch {
        setTheme(getVillageTheme());
      }
    };
    window.addEventListener(VILLAGE_THEME_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(VILLAGE_THEME_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty("--color-accent-orange", theme.color);
    root.setProperty("--color-accent-gold", theme.secondary);
    root.setProperty("--accent-rgb", hexToRgbTriplet(theme.color));
    root.setProperty("--accent-secondary-rgb", hexToRgbTriplet(theme.secondary));
  }, [theme]);

  return theme;
}
