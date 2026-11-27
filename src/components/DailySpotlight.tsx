import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, RotateCcw, Shuffle, Sparkles } from "lucide-react";
import { SHINOBI_ROSTER } from "../data/shinobi";
import type { Shinobi } from "../data/shinobi";
import { JUTSU_DATA } from "../data/jutsu";
import type { Jutsu } from "../data/jutsu";
import { useReducedMotion } from "../hooks/useReducedMotion";
import PageHeader from "./PageHeader";

interface SpotlightPicks {
  shinobi: Shinobi;
  jutsu: Jutsu;
}

/** Local calendar day in YYYY-MM-DD form (never UTC, per the daily-pick spec). */
function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** FNV-1a: small, stable across browsers, and plenty for picking an index. */
function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pickForDay<T>(items: readonly T[], dateKey: string, salt: string): T {
  return items[hashString(`${dateKey}:${salt}`) % items.length];
}

function pickRandom<T>(items: readonly T[], ...exclude: T[]): T {
  const choices = items.filter((item) => !exclude.includes(item));
  const pool = choices.length > 0 ? choices : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

function initialsFor(name: string): string {
  return name
    .replace(/\(.*?\)/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function ShinobiPortrait({ shinobi }: { shinobi: Shinobi }) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative h-56 w-full overflow-hidden border-b border-white/5 bg-white/2 sm:h-64">
      {hasError ? (
        <div
          role="img"
          aria-label={`Portrait placeholder for ${shinobi.name}`}
          className="flex h-full w-full items-center justify-center"
          style={{
            background: `radial-gradient(circle at 50% 40%, ${shinobi.color}22 0%, rgba(10, 10, 12, 0.94) 72%)`,
          }}
        >
          <span
            aria-hidden="true"
            className="flex h-20 w-20 items-center justify-center rounded-full border font-cinzel text-2xl font-black text-white/90"
            style={{
              borderColor: `${shinobi.color}66`,
              backgroundColor: `${shinobi.color}18`,
              boxShadow: `0 0 28px ${shinobi.color}26`,
            }}
          >
            {initialsFor(shinobi.name)}
          </span>
        </div>
      ) : (
        <img
          src={`/Shinobi/${shinobi.id}.jpg`}
          alt={`Portrait of ${shinobi.name}`}
          loading="lazy"
          decoding="async"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0b0b0d] to-transparent"
      />
    </div>
  );
}

export default function DailySpotlight() {
  const reducedMotion = useReducedMotion();
  const [dateKey, setDateKey] = useState(() => getLocalDateKey(new Date()));
  const [surprise, setSurprise] = useState<SpotlightPicks | null>(null);
  const isSurprise = surprise !== null;

  // Roll over to the next day's picks if the page stays open past local midnight.
  useEffect(() => {
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const timeout = window.setTimeout(
      () => {
        setDateKey(getLocalDateKey(new Date()));
        setSurprise(null);
      },
      nextMidnight.getTime() - now.getTime() + 50,
    );
    return () => window.clearTimeout(timeout);
  }, [dateKey]);

  const dailyPicks = useMemo<SpotlightPicks>(
    () => ({
      shinobi: pickForDay(SHINOBI_ROSTER, dateKey, "shinobi"),
      jutsu: pickForDay(JUTSU_DATA, dateKey, "jutsu"),
    }),
    [dateKey],
  );

  const picks = surprise ?? dailyPicks;

  const handleSurprise = () => {
    setSurprise({
      shinobi: pickRandom(SHINOBI_ROSTER, dailyPicks.shinobi, picks.shinobi),
      jutsu: pickRandom(JUTSU_DATA, dailyPicks.jutsu, picks.jutsu),
    });
  };

  return (
    <motion.section
      id="daily-spotlight"
      aria-labelledby="daily-spotlight-heading"
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={reducedMotion ? undefined : { once: true, margin: "-40px" }}
      transition={reducedMotion ? undefined : { duration: 0.6, ease: "easeOut" }}
      className="relative px-6 py-20 md:px-12"
    >
      <div className="mx-auto max-w-7xl">
        <PageHeader
          eyebrow="Daily Picks"
          title={
            <>
              <span id="daily-spotlight-heading">
                DAILY <span className="text-accent-orange">SPOTLIGHT</span>
              </span>
            </>
          }
          subtitle="One shinobi and one jutsu chosen by the calendar. Come back tomorrow for a new pairing."
          align="left"
          headingLevel="h2"
        >
          <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="font-cinzel text-[10px] font-semibold uppercase tracking-[0.25em] text-accent-gold">
              {dateKey} · refreshes at local midnight
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSurprise}
                aria-pressed={isSurprise}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-accent-orange/40 bg-accent-orange/10 px-5 py-2.5 font-cinzel text-[11px] font-bold uppercase tracking-[0.18em] text-accent-orange transition-colors hover:bg-accent-orange/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange focus-visible:ring-offset-2 focus-visible:ring-offset-[#070707] motion-reduce:transition-none"
              >
                <Shuffle size={14} aria-hidden="true" />
                Surprise me
              </button>
              {isSurprise && (
                <button
                  type="button"
                  onClick={() => setSurprise(null)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 font-cinzel text-[11px] font-bold uppercase tracking-[0.18em] text-white/70 transition-colors hover:border-accent-gold/40 hover:text-accent-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange focus-visible:ring-offset-2 focus-visible:ring-offset-[#070707] motion-reduce:transition-none"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  Back to today
                </button>
              )}
            </div>
          </div>
        </PageHeader>

        {isSurprise && (
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-accent-gold/30 bg-accent-gold/5 px-4 py-3 text-xs font-poppins text-accent-gold">
            <Sparkles size={16} className="mt-px shrink-0" aria-hidden="true" />
            <p>
              <strong className="font-cinzel uppercase tracking-widest">
                Random encounter.
              </strong>{" "}
              These are surprise picks, not today&apos;s featured shinobi or jutsu.
            </p>
          </div>
        )}

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {isSurprise ? "Surprise picks" : "Today's picks"}: {picks.shinobi.name} and{" "}
          {picks.jutsu.name}.
        </p>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {/* Shinobi of the day */}
          <motion.article
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={reducedMotion ? undefined : { once: true, margin: "-40px" }}
            transition={
              reducedMotion
                ? undefined
                : { duration: 0.5, delay: 0.05, ease: "easeOut" }
            }
            className="glass-panel-glow h-full overflow-hidden rounded-2xl"
          >
            <Link
              key={picks.shinobi.id}
              to={`/shinobi/${picks.shinobi.id}`}
              className="group flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-orange"
            >
              <ShinobiPortrait shinobi={picks.shinobi} />
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <span className="font-cinzel text-[10px] font-semibold uppercase tracking-[0.22em] text-accent-orange">
                  {isSurprise ? "Surprise pick" : "Shinobi of the day"}
                </span>
                <h3 className="mt-3 font-cinzel text-2xl font-black tracking-wider text-white transition-colors duration-300 group-hover:text-accent-orange motion-reduce:transition-none">
                  {picks.shinobi.name}
                </h3>
                <p className="mt-1 font-poppins text-xs uppercase tracking-[0.16em] text-white/45">
                  {picks.shinobi.rank}
                </p>
                <p className="mt-4 line-clamp-3 font-poppins text-sm leading-relaxed text-white/60">
                  {picks.shinobi.description}
                </p>
                <dl className="mt-5 grid grid-cols-2 gap-3 font-poppins text-xs">
                  <div>
                    <dt className="text-[10px] uppercase tracking-widest text-accent-gold">
                      Clan
                    </dt>
                    <dd className="mt-1 text-white/80">{picks.shinobi.clan}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-widest text-accent-gold">
                      Village
                    </dt>
                    <dd className="mt-1 text-white/80">{picks.shinobi.village}</dd>
                  </div>
                </dl>
                <div className="mt-5 flex flex-wrap gap-2">
                  {picks.shinobi.specialty
                    .split(",")
                    .slice(0, 3)
                    .map((part) => (
                      <span
                        key={part}
                        className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-poppins text-[10px] text-white/70"
                      >
                        {part.trim()}
                      </span>
                    ))}
                </div>
                <span className="mt-auto flex items-center gap-1.5 border-t border-white/5 pt-5 font-cinzel text-[10px] uppercase tracking-[0.2em] text-white/40 transition-colors duration-300 group-hover:text-accent-gold motion-reduce:transition-none">
                  View shinobi file
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </div>
            </Link>
          </motion.article>

          {/* Jutsu of the day */}
          <motion.article
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={reducedMotion ? undefined : { once: true, margin: "-40px" }}
            transition={
              reducedMotion
                ? undefined
                : { duration: 0.5, delay: 0.12, ease: "easeOut" }
            }
            className="glass-panel relative h-full overflow-hidden rounded-2xl"
          >
            <Link
              to={`/jutsu/${picks.jutsu.id}`}
              className="group relative flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-orange"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 -top-10 select-none font-cinzel text-[8rem] leading-none text-white/[0.03]"
              >
                {picks.jutsu.japaneseName.slice(0, 2)}
              </span>
              <div className="relative flex flex-1 flex-col p-6 sm:p-7">
                <span className="font-cinzel text-[10px] font-semibold uppercase tracking-[0.22em] text-accent-orange">
                  {isSurprise ? "Surprise pick" : "Jutsu of the day"}
                </span>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-md border border-accent-orange/30 bg-accent-orange/10 px-2.5 py-1 font-cinzel text-[10px] font-bold uppercase tracking-widest text-accent-orange">
                    {picks.jutsu.rank}-Rank
                  </span>
                  <span className="rounded-md border border-accent-gold/30 bg-accent-gold/10 px-2.5 py-1 font-cinzel text-[10px] font-bold uppercase tracking-widest text-accent-gold">
                    {picks.jutsu.type}
                  </span>
                  <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-cinzel text-[10px] font-bold uppercase tracking-widest text-white/70">
                    {picks.jutsu.element} Element
                  </span>
                </div>
                <h3 className="mt-5 font-cinzel text-2xl font-black tracking-wider text-white transition-colors duration-300 group-hover:text-accent-orange motion-reduce:transition-none">
                  {picks.jutsu.name}
                </h3>
                <p lang="ja" className="mt-1 font-cinzel text-lg text-accent-gold/80">
                  {picks.jutsu.japaneseName}
                </p>
                <p className="mt-4 line-clamp-4 font-poppins text-sm leading-relaxed text-white/60">
                  {picks.jutsu.description}
                </p>
                <dl className="mt-5 grid gap-3 font-poppins text-xs">
                  <div>
                    <dt className="text-[10px] uppercase tracking-widest text-accent-gold">
                      Creator
                    </dt>
                    <dd className="mt-1 text-white/80">{picks.jutsu.creator}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-widest text-accent-gold">
                      Notable users
                    </dt>
                    <dd className="mt-1 text-white/80">
                      {picks.jutsu.notableUsers.slice(0, 3).join(", ")}
                    </dd>
                  </div>
                </dl>
                <span className="mt-auto flex items-center gap-1.5 border-t border-white/5 pt-5 font-cinzel text-[10px] uppercase tracking-[0.2em] text-white/40 transition-colors duration-300 group-hover:text-accent-gold motion-reduce:transition-none">
                  View jutsu file
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </div>
            </Link>
          </motion.article>
        </div>
      </div>
    </motion.section>
  );
}
