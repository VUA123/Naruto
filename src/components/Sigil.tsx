import type { CSSProperties } from "react";
import {
  Bomb,
  Bug,
  CircleDot,
  Cloud,
  CloudLightning,
  Dog,
  Droplets,
  Eye,
  Fan,
  Fish,
  Flame,
  Hand,
  HandFist,
  Hourglass,
  KeyRound,
  Landmark,
  Leaf,
  MapPin,
  Mountain,
  Orbit,
  Pointer,
  Rabbit,
  ScrollText,
  Shell,
  Shield,
  Skull,
  Sparkles,
  Sword,
  Swords,
  Target,
  WavesHorizontal,
  Wind,
  Worm,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/**
 * One visual language for every symbolic mark in the archive.
 * Replaces platform-dependent emoji with consistent thin-line SVG sigils.
 */
const SIGILS: Record<string, LucideIcon> = {
  leaf: Leaf,
  sand: Hourglass,
  mist: WavesHorizontal,
  cloud: CloudLightning,
  stone: Mountain,
  all: Orbit,
  fire: Flame,
  wind: Wind,
  lightning: Zap,
  earth: Mountain,
  water: Droplets,
  summons: Bug,
  tools: Sword,
  seals: KeyRound,
  shell: Shell,
  snake: Worm,
  monkey: Rabbit,
  dog: Dog,
  shark: Fish,
  fan: Fan,
  fist: HandFist,
  mask: Eye,
  disc: CircleDot,
  pin: MapPin,
  star: Sparkles,
  skull: Skull,
  hand: Hand,
  finger: Pointer,
  impact: Bomb,
  valley: Swords,
  monument: Landmark,
  rasengan: Orbit,
  sharingan: Eye,
  will: Flame,
  akatsuki: Cloud,
  swords: Swords,
  scroll: ScrollText,
  shield: Shield,
  target: Target,
};

interface SigilProps {
  name: string;
  size?: number | string;
  className?: string;
  style?: CSSProperties;
  strokeWidth?: number;
  "aria-hidden"?: boolean;
}

export default function Sigil({
  name,
  size = 16,
  className = "",
  style,
  strokeWidth = 1.6,
}: SigilProps) {
  const Icon = SIGILS[name] ?? Sparkles;
  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      className={`shrink-0 ${className}`}
      style={style}
      aria-hidden="true"
      focusable="false"
    />
  );
}
