import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "./PageHeader";
import Sigil from "./Sigil";
import AnimatedNumber from "./AnimatedNumber";
import usePointerSpotlight from "../hooks/usePointerSpotlight";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { SHINOBI_ROSTER } from "../data/shinobi";
import { CLAN_DATA } from "../data/clans";
import { VILLAGE_DATA } from "../data/villages";
import { BIJUU_CODEX } from "../data/bijuu";
import { JUTSU_DATA } from "../data/jutsu";
import { EPIC_BATTLES } from "../data/battles";
import { DETAIL_ENTRIES } from "../data/details";

interface ArchiveCard {
  path: string;
  title: string;
  note: string;
  count: number;
  sigil: string;
  color: string;
  span: string;
  image?: string;
}

const CARDS: ArchiveCard[] = [
  {
    path: "/shinobi",
    title: "Shinobi Directory",
    note: "Dossiers, stats & clan ties",
    count: SHINOBI_ROSTER.length,
    sigil: "shield",
    color: "#ff7a18",
    span: "col-span-2 lg:col-span-3 lg:row-span-2",
    image: "/Shinobi/naruto.jpg",
  },
  {
    path: "/clans",
    title: "Clan Archives",
    note: "Bloodlines & hereditary gifts",
    count: CLAN_DATA.length,
    sigil: "scroll",
    color: "#d62828",
    span: "col-span-2 lg:col-span-3",
  },
  {
    path: "/villages",
    title: "Hidden Villages",
    note: "The five great nations",
    count: VILLAGE_DATA.length,
    sigil: "leaf",
    color: "#ffb347",
    span: "col-span-2 lg:col-span-3",
  },
  {
    path: "/bijuu",
    title: "Bijū Codex",
    note: "The nine Tailed Beasts",
    count: BIJUU_CODEX.length,
    sigil: "star",
    color: "#a78bfa",
    span: "col-span-1 lg:col-span-2",
  },
  {
    path: "/jutsu",
    title: "Jutsu Library",
    note: "Techniques by rank & nature",
    count: JUTSU_DATA.length,
    sigil: "rasengan",
    color: "#3b82f6",
    span: "col-span-1 lg:col-span-2",
  },
  {
    path: "/battles",
    title: "Epic Battles",
    note: "Clashes that shaped history",
    count: EPIC_BATTLES.length,
    sigil: "swords",
    color: "#ef4444",
    span: "col-span-2 lg:col-span-2",
  },
];

const STATS = [
  { label: "Archive records", value: DETAIL_ENTRIES.length },
  { label: "Shinobi catalogued", value: SHINOBI_ROSTER.length },
  { label: "Tailed beasts", value: BIJUU_CODEX.length },
  { label: "Villages mapped", value: VILLAGE_DATA.length },
];

export default function ArchiveOverview() {
  const reducedMotion = useReducedMotion();
  const spotlight = usePointerSpotlight();

  return (
    <section className="relative py-20 px-6 md:px-12 bg-[#070707]">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          eyebrow="Inside the archive"
          title="CHOOSE YOUR PATH"
          subtitle="Six gateways into the shinobi world — start wherever your curiosity takes you."
        />

        <div className="grid grid-cols-2 lg:grid-cols-6 auto-rows-[150px] lg:auto-rows-[160px] gap-4">
          {CARDS.map((card, index) => (
            <motion.div
              key={card.path}
              initial={{ opacity: 0, y: reducedMotion ? 0 : 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: reducedMotion ? 0 : index * 0.05 }}
              className={`pointer-spotlight relative ${card.span}`}
              {...spotlight}
            >
              <Link
                to={card.path}
                className="group relative flex h-full w-full flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition-colors hover:border-accent-orange/40 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange"
                style={{ color: card.color }}
              >
                {card.image && (
                  <img
                    src={card.image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-top opacity-30 grayscale-[45%] transition duration-700 group-hover:scale-105 group-hover:opacity-45 group-hover:grayscale-0"
                  />
                )}
                <div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  style={{
                    background: `linear-gradient(135deg, ${card.color}20 0%, transparent 58%)`,
                  }}
                />
                <Sigil
                  name={card.sigil}
                  size={44}
                  className="absolute right-5 top-5 opacity-30 transition-transform duration-500 group-hover:-rotate-6 group-hover:opacity-60"
                />
                <span className="relative z-10 text-[10px] font-cinzel font-bold uppercase tracking-[0.2em] text-white/55">
                  {card.count} entries
                </span>
                <h3 className="relative z-10 mt-1 font-cinzel text-lg font-bold tracking-wide text-white">
                  {card.title}
                </h3>
                <p className="relative z-10 text-[11px] leading-relaxed text-white/60">{card.note}</p>
                <ArrowUpRight
                  size={16}
                  className="absolute bottom-5 right-5 z-10 text-white/60 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent-orange"
                  aria-hidden="true"
                />
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/8 bg-white/5 md:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="bg-[#0a0a0b] px-5 py-6 text-center">
              <AnimatedNumber
                value={stat.value}
                className="block font-cinzel text-2xl font-black text-accent-orange md:text-3xl"
              />
              <span className="mt-1 block text-[10px] font-cinzel uppercase tracking-[0.18em] text-white/55">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
