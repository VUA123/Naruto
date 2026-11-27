import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import { useReducedMotion } from "../hooks/useReducedMotion";

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  className?: string;
  suffix?: string;
  decimals?: number;
}

/** Counts up to a stat value without shifting digit widths. */
export default function AnimatedNumber({
  value,
  duration = 0.8,
  className = "",
  suffix = "",
  decimals = 0,
}: AnimatedNumberProps) {
  const reducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(reducedMotion ? value : 0);
  const current = useRef(display);
  const format = (input: number) => input.toFixed(decimals);

  useEffect(() => {
    if (reducedMotion) {
      current.current = value;
      setDisplay(value);
      return;
    }

    const controls = animate(current.current, value, {
      duration,
      ease: "easeOut",
      onUpdate: (next) => {
        const rounded = Number(next.toFixed(decimals));
        current.current = rounded;
        setDisplay(rounded);
      },
    });

    return () => controls.stop();
  }, [value, duration, decimals, reducedMotion]);

  return (
    <span className={`tabular-nums ${className}`}>
      {format(display)}
      {suffix}
    </span>
  );
}
