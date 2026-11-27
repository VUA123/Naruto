import { useId, useState } from "react";
import { motion } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeftRight, Crown, MapPin, Shuffle, Sparkles, Swords } from "lucide-react";
import { SHINOBI_ROSTER } from "../data/shinobi";
import type { Shinobi } from "../data/shinobi";
import { useReducedMotion } from "../hooks/useReducedMotion";
import usePointerSpotlight from "../hooks/usePointerSpotlight";
import PageHeader from "../components/PageHeader";
import AnimatedNumber from "../components/AnimatedNumber";
import ShareButton from "../components/ShareButton";

type StatKey = keyof Shinobi["stats"];

const STATS: Array<{ key: StatKey; label: string }> = [
  { key: "ninjutsu", label: "Ninjutsu" },
  { key: "taijutsu", label: "Taijutsu" },
  { key: "genjutsu", label: "Genjutsu" },
  { key: "intelligence", label: "Intelligence" },
  { key: "stamina", label: "Stamina" },
];

const ROSTER_OPTIONS = [...SHINOBI_ROSTER].sort((a, b) => a.name.localeCompare(b.name));
const DEFAULT_LEFT = "naruto";
const DEFAULT_RIGHT = "sasuke";

function resolveFighter(id: string | null, fallbackId: string): Shinobi {
  return (
    SHINOBI_ROSTER.find((fighter) => fighter.id === id) ??
    SHINOBI_ROSTER.find((fighter) => fighter.id === fallbackId) ??
    SHINOBI_ROSTER[0]
  );
}

function getInitials(name: string): string {
  return name
    .replace(/\(.*?\)/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const normalize = (value: string): string => value.trim().toLowerCase();

const villageRoot = (village: string): string =>
  normalize(village.split("/")[0] ?? "")
    .replace(/\(.*?\)/g, "")
    .trim();

interface FighterCardProps {
  fighter: Shinobi;
  side: "left" | "right";
  reducedMotion: boolean;
}

function FighterCard({ fighter, side, reducedMotion }: FighterCardProps) {
  const [imgError, setImgError] = useState(false);
  const spotlight = usePointerSpotlight();
  const initials = getInitials(fighter.name);
  const detailAlign = side === "right" ? "md:justify-end" : "md:justify-start";

  return (
    <motion.article
      initial={reducedMotion ? false : { opacity: 0, x: side === "left" ? -18 : 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.45, ease: "easeOut" }}
      className="glass-panel-glow pointer-spotlight relative h-full overflow-hidden rounded-3xl border border-white/5 p-6 md:p-8"
      {...spotlight}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background: `radial-gradient(circle at ${side === "left" ? "15%" : "85%"} 0%, ${fighter.color}18 0%, transparent 65%)`,
        }}
      />

      <div
        className={`relative flex flex-col items-center gap-5 text-center md:gap-6 ${
          side === "right" ? "md:flex-row-reverse md:text-right" : "md:flex-row md:text-left"
        }`}
      >
        <div
          className="h-32 w-32 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-white/5 md:h-40 md:w-40"
          style={{ borderColor: `${fighter.color}55` }}
        >
          {!imgError ? (
            <img
              src={`/Shinobi/${fighter.id}.jpg`}
              alt={`Portrait of ${fighter.name}`}
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center font-cinzel text-4xl font-black text-white/90"
              style={{
                background: `radial-gradient(circle at 50% 35%, ${fighter.color}33 0%, rgba(10,10,12,0.92) 72%)`,
              }}
              aria-hidden="true"
            >
              {initials}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <span
            className="mb-2 inline-block rounded border border-white/10 px-2 py-1 font-cinzel text-[10px] font-semibold uppercase tracking-[0.18em]"
            style={{
              color: fighter.color,
              backgroundColor: `${fighter.color}12`,
              borderColor: `${fighter.color}35`,
            }}
          >
            {fighter.rank}
          </span>
          <h3 className="font-cinzel text-2xl font-black tracking-wider text-white md:text-3xl">
            {fighter.name}
          </h3>

          <div className="mt-3 space-y-1.5 font-poppins text-xs text-white/55">
            <p className={`flex items-center justify-center gap-1.5 ${detailAlign}`}>
              <MapPin size={13} className="shrink-0 text-accent-orange" aria-hidden="true" />
              <span>
                <span className="text-white/35">Village:</span>{" "}
                <strong className="font-medium text-white/85">{fighter.village}</strong>
              </span>
            </p>
            <p className={`flex items-center justify-center gap-1.5 ${detailAlign}`}>
              <Sparkles size={13} className="shrink-0 text-accent-orange" aria-hidden="true" />
              <span>
                <span className="text-white/35">Clan:</span>{" "}
                <strong className="font-medium text-white/85">{fighter.clan}</strong>
              </span>
            </p>
          </div>

          <Link
            to={`/shinobi/${fighter.id}`}
            className={`mt-4 inline-flex items-center gap-1.5 rounded font-cinzel text-xs font-bold uppercase tracking-widest text-accent-orange transition-colors hover:text-accent-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange focus-visible:ring-offset-2 focus-visible:ring-offset-[#070707] ${
              side === "right" ? "md:ml-auto" : ""
            }`}
          >
            View dossier <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export default function Compare() {
  const [searchParams, setSearchParams] = useSearchParams();
  const reducedMotion = useReducedMotion();
  const leftSelectId = useId();
  const rightSelectId = useId();

  const left = resolveFighter(searchParams.get("a"), DEFAULT_LEFT);
  const right = resolveFighter(searchParams.get("b"), DEFAULT_RIGHT);

  const leftTotal = STATS.reduce((sum, { key }) => sum + left.stats[key], 0);
  const rightTotal = STATS.reduce((sum, { key }) => sum + right.stats[key], 0);
  const leftAverage = leftTotal / STATS.length;
  const rightAverage = rightTotal / STATS.length;
  const pointGap = Math.abs(leftTotal - rightTotal);
  const edgeText =
    pointGap === 0
      ? "Dead even — neither shinobi holds an overall edge."
      : `${leftTotal > rightTotal ? left.name : right.name} holds the overall edge by ${pointGap} points.`;

  const sharedNatures = (left.natures ?? []).filter((nature) =>
    (right.natures ?? []).some((other) => normalize(other) === normalize(nature)),
  );
  const leftClan = normalize(left.clan);
  const rightClan = normalize(right.clan);
  const sharedClan = leftClan !== "unknown" && leftClan === rightClan ? left.clan : null;
  const leftVillage = villageRoot(left.village);
  const rightVillage = villageRoot(right.village);
  const sharedVillage =
    leftVillage !== "unknown" && leftVillage === rightVillage
      ? left.village.split("/")[0]?.trim() ?? left.village
      : null;

  const overlaps: Array<{ label: string; value: string }> = [];
  if (sharedVillage) overlaps.push({ label: "Village", value: sharedVillage });
  if (sharedClan) overlaps.push({ label: "Clan", value: sharedClan });
  sharedNatures.forEach((nature) => overlaps.push({ label: "Nature", value: nature }));

  const updateParam = (slot: "a" | "b", id: string) => {
    const next = new URLSearchParams(searchParams);
    next.set(slot, id);
    setSearchParams(next, { replace: true });
  };

  const handleSwap = () => {
    const next = new URLSearchParams(searchParams);
    next.set("a", right.id);
    next.set("b", left.id);
    setSearchParams(next, { replace: true });
  };

  const handleRandom = () => {
    if (SHINOBI_ROSTER.length < 2) return;
    const firstIndex = Math.floor(Math.random() * SHINOBI_ROSTER.length);
    let secondIndex = Math.floor(Math.random() * SHINOBI_ROSTER.length);
    if (secondIndex === firstIndex) {
      secondIndex = (secondIndex + 1) % SHINOBI_ROSTER.length;
    }
    const next = new URLSearchParams(searchParams);
    next.set("a", SHINOBI_ROSTER[firstIndex].id);
    next.set("b", SHINOBI_ROSTER[secondIndex].id);
    setSearchParams(next, { replace: true });
  };

  return (
    <section id="compare" className="relative min-h-screen overflow-hidden bg-[#070707] px-6 py-24 md:px-12">
      <div className="mx-auto max-w-7xl">
        <PageHeader
          eyebrow="Head-to-head Analysis"
          title={<>SHINOBI <span className="text-accent-orange">COMPARE</span></>}
          subtitle="Head-to-head tale of the tape · shareable matchups"
          align="left"
        />

        <div className="glass-panel mb-10 rounded-2xl border border-white/5 p-4 md:p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor={leftSelectId}
                className="mb-2 block font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-accent-gold"
              >
                Fighter A (left)
              </label>
              <select
                id={leftSelectId}
                value={left.id}
                onChange={(event) => updateParam("a", event.target.value)}
                className="w-full cursor-pointer rounded-xl border border-white/10 bg-[#111111] px-4 py-3 font-poppins text-sm text-white transition-colors focus-visible:border-accent-orange/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070707]"
              >
                {ROSTER_OPTIONS.map((fighter) => (
                  <option key={fighter.id} value={fighter.id}>
                    {fighter.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor={rightSelectId}
                className="mb-2 block font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-accent-gold"
              >
                Fighter B (right)
              </label>
              <select
                id={rightSelectId}
                value={right.id}
                onChange={(event) => updateParam("b", event.target.value)}
                className="w-full cursor-pointer rounded-xl border border-white/10 bg-[#111111] px-4 py-3 font-poppins text-sm text-white transition-colors focus-visible:border-accent-orange/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070707]"
              >
                {ROSTER_OPTIONS.map((fighter) => (
                  <option key={fighter.id} value={fighter.id}>
                    {fighter.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap fighters"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 font-cinzel text-[11px] font-bold uppercase tracking-widest text-white/75 transition-colors hover:border-accent-orange/40 hover:text-accent-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange focus-visible:ring-offset-2 focus-visible:ring-offset-[#070707]"
            >
              <ArrowLeftRight size={14} aria-hidden="true" /> Swap fighters
            </button>
            <button
              type="button"
              onClick={handleRandom}
              aria-label="Random matchup"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-accent-orange/30 bg-accent-orange/10 px-5 py-2.5 font-cinzel text-[11px] font-bold uppercase tracking-widest text-accent-orange transition-colors hover:bg-accent-orange/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange focus-visible:ring-offset-2 focus-visible:ring-offset-[#070707]"
            >
              <Shuffle size={14} aria-hidden="true" /> Random matchup
            </button>
            <ShareButton label="Share matchup" />
          </div>
        </div>

        <div className="mb-10 grid grid-cols-1 gap-5 lg:grid-cols-11">
          <div className="lg:col-span-5">
            <FighterCard fighter={left} side="left" reducedMotion={reducedMotion} />
          </div>
          <div className="flex items-center justify-center lg:col-span-1">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.4, delay: reducedMotion ? 0 : 0.15 }}
              className="accent-box-glow flex h-14 w-14 items-center justify-center rounded-full border border-accent-orange/40 bg-accent-orange/5 font-cinzel text-lg font-black italic text-accent-orange"
            >
              VS
            </motion.div>
          </div>
          <div className="lg:col-span-5">
            <FighterCard fighter={right} side="right" reducedMotion={reducedMotion} />
          </div>
        </div>

        <div className="glass-panel mb-10 rounded-3xl border border-white/5 p-6 md:p-8">
          <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/5 pb-4">
            <h3 className="flex items-center gap-2 font-cinzel text-sm font-bold uppercase tracking-[0.18em] text-accent-gold">
              <Sparkles size={14} className="text-accent-orange" aria-hidden="true" /> Stat breakdown
            </h3>
            <span className="hidden font-poppins text-[10px] uppercase tracking-widest text-white/30 sm:block">
              Scale 0 — 100
            </span>
          </div>

          <div className="space-y-5">
            {STATS.map(({ key, label }) => {
              const leftValue = left.stats[key];
              const rightValue = right.stats[key];
              const leftLeads = leftValue > rightValue;
              const rightLeads = rightValue > leftValue;
              const leaderName = leftLeads ? left.name : rightLeads ? right.name : null;
              const gap = Math.abs(leftValue - rightValue);

              return (
                <div key={key} className="grid grid-cols-12 items-center gap-2 md:gap-3">
                  <div className="col-span-1 text-right">
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-xs font-bold md:text-sm ${
                        leftLeads ? "text-accent-gold" : "text-white/50"
                      }`}
                    >
                      {leftLeads && <Crown size={10} aria-hidden="true" />}
                      <AnimatedNumber value={leftValue} />
                    </span>
                  </div>

                  <div
                    className={`col-span-4 flex h-2 justify-end overflow-hidden rounded-full bg-white/5 ${
                      leftLeads ? "ring-1 ring-accent-gold/30" : ""
                    }`}
                    role="meter"
                    aria-label={`${left.name} ${label}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={leftValue}
                  >
                    <motion.div
                      initial={reducedMotion ? false : { width: "0%" }}
                      animate={{ width: `${leftValue}%` }}
                      transition={{ duration: reducedMotion ? 0 : 0.8, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{
                        background: leftLeads
                          ? `linear-gradient(to left, ${left.color}, var(--color-accent-gold))`
                          : `${left.color}99`,
                      }}
                    />
                  </div>

                  <div className="col-span-2 min-w-0 text-center">
                    <p className="truncate font-cinzel text-[9px] font-bold uppercase tracking-widest text-white/60 sm:text-[10px]">
                      {label}
                    </p>
                    <p
                      className={`truncate font-poppins text-[8px] uppercase tracking-wider ${
                        leaderName ? "text-accent-orange" : "text-white/30"
                      }`}
                    >
                      {leaderName ? `${leaderName.split(" ")[0]} +${gap}` : "Even"}
                    </p>
                  </div>

                  <div
                    className={`col-span-4 flex h-2 overflow-hidden rounded-full bg-white/5 ${
                      rightLeads ? "ring-1 ring-accent-gold/30" : ""
                    }`}
                    role="meter"
                    aria-label={`${right.name} ${label}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={rightValue}
                  >
                    <motion.div
                      initial={reducedMotion ? false : { width: "0%" }}
                      animate={{ width: `${rightValue}%` }}
                      transition={{ duration: reducedMotion ? 0 : 0.8, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{
                        background: rightLeads
                          ? `linear-gradient(to right, ${right.color}, var(--color-accent-gold))`
                          : `${right.color}99`,
                      }}
                    />
                  </div>

                  <div className="col-span-1 text-left">
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-xs font-bold md:text-sm ${
                        rightLeads ? "text-accent-gold" : "text-white/50"
                      }`}
                    >
                      <AnimatedNumber value={rightValue} />
                      {rightLeads && <Crown size={10} aria-hidden="true" />}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.5, ease: "easeOut" }}
          aria-live="polite"
          aria-atomic="true"
          className="glass-panel-glow mb-10 rounded-3xl border border-accent-orange/15 p-6 md:p-8"
        >
          <h3 className="mb-5 flex items-center gap-2 font-cinzel text-sm font-bold uppercase tracking-[0.18em] text-accent-gold">
            <Swords size={14} className="text-accent-orange" aria-hidden="true" /> Verdict
          </h3>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-white/5 bg-white/2 p-4">
              <p className="font-poppins text-[10px] uppercase tracking-widest text-white/35">
                {left.name} · Total
              </p>
              <AnimatedNumber value={leftTotal} className="mt-1 block font-cinzel text-2xl font-black text-white" />
            </div>
            <div className="rounded-xl border border-white/5 bg-white/2 p-4">
              <p className="font-poppins text-[10px] uppercase tracking-widest text-white/35">
                {left.name} · Average
              </p>
              <AnimatedNumber
                value={leftAverage}
                decimals={1}
                className="mt-1 block font-cinzel text-2xl font-black text-white"
              />
            </div>
            <div className="rounded-xl border border-white/5 bg-white/2 p-4">
              <p className="font-poppins text-[10px] uppercase tracking-widest text-white/35">
                {right.name} · Total
              </p>
              <AnimatedNumber value={rightTotal} className="mt-1 block font-cinzel text-2xl font-black text-white" />
            </div>
            <div className="rounded-xl border border-white/5 bg-white/2 p-4">
              <p className="font-poppins text-[10px] uppercase tracking-widest text-white/35">
                {right.name} · Average
              </p>
              <AnimatedNumber
                value={rightAverage}
                decimals={1}
                className="mt-1 block font-cinzel text-2xl font-black text-white"
              />
            </div>
          </div>
          <p className="mt-5 flex items-center gap-2 font-poppins text-sm text-white/75">
            <Swords size={15} className="shrink-0 text-accent-orange" aria-hidden="true" />
            <span>
              <strong className="text-accent-gold">Edge:</strong> {edgeText}
            </span>
          </p>
        </motion.div>

        <div className="glass-panel rounded-3xl border border-white/5 p-6 md:p-8">
          <h3 className="mb-4 flex items-center gap-2 font-cinzel text-sm font-bold uppercase tracking-[0.18em] text-accent-gold">
            <Sparkles size={14} className="text-accent-orange" aria-hidden="true" /> Shared ties
          </h3>
          {overlaps.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {overlaps.map((overlap, index) => (
                <span
                  key={`${overlap.label}-${overlap.value}-${index}`}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-poppins text-xs text-white/85"
                >
                  <span className="mr-1.5 font-cinzel text-[9px] uppercase tracking-widest text-white/35">
                    {overlap.label}
                  </span>
                  {overlap.value}
                </span>
              ))}
            </div>
          ) : (
            <p className="font-poppins text-xs text-white/45">
              No shared clan, home village or chakra nature — a true clash of opposing paths.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
