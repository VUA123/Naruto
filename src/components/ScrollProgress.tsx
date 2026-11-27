import { motion, useScroll, useSpring } from "framer-motion";

/** Thin reading-progress line pinned above the navbar. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      className="no-print fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-gradient-to-r from-accent-orange to-accent-gold"
      style={{ scaleX }}
    />
  );
}
