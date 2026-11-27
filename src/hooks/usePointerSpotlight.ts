import { useCallback } from "react";
import type { PointerEvent } from "react";

/** Writes pointer-relative coordinates into CSS vars for a radial spotlight. */
export default function usePointerSpotlight() {
  const onPointerMove = useCallback((event: PointerEvent<HTMLElement>) => {
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    element.style.setProperty("--spot-x", `${((event.clientX - rect.left) / rect.width) * 100}%`);
    element.style.setProperty("--spot-y", `${((event.clientY - rect.top) / rect.height) * 100}%`);
  }, []);

  const onPointerLeave = useCallback((event: PointerEvent<HTMLElement>) => {
    const element = event.currentTarget;
    element.style.setProperty("--spot-x", "50%");
    element.style.setProperty("--spot-y", "50%");
  }, []);

  return { onPointerMove, onPointerLeave };
}
