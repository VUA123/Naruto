import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Check, RotateCcw, Trophy, X } from "lucide-react";
import { JUTSU_DATA } from "../data/jutsu";
import { SHINOBI_ROSTER } from "../data/shinobi";
import { EPIC_BATTLES } from "../data/battles";
import { BIJUU_CODEX } from "../data/bijuu";
import { CLAN_DATA } from "../data/clans";
import { VILLAGE_DATA } from "../data/villages";
import { useReducedMotion } from "../hooks/useReducedMotion";
import PageHeader from "../components/PageHeader";

interface Question {
  id: string;
  category: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  fact: string;
}

type DifficultyId = "novice" | "adept" | "kage";
type Phase = "start" | "playing" | "results";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange focus-visible:ring-offset-2 focus-visible:ring-offset-[#070707]";
const SHUFFLE_BASE_SEED = 0x5eed1234;
const QUIZ_BEST_KEY = "ninja-quiz-best";

function readBestScore(): number {
  try {
    const value = Number(localStorage.getItem(QUIZ_BEST_KEY));
    return Number.isFinite(value) ? Math.min(Math.max(value, 0), 100) : 0;
  } catch {
    return 0;
  }
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Small deterministic PRNG so each attempt has a repeatable, varied shuffle. */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher-Yates shuffle, driven by an injected RNG. */
function fisherYates<T>(values: T[], rng: () => number): T[] {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rng() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function shortFact(text: string): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= 210) return cleaned;
  const cut = cleaned.slice(0, 207);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function firstPart(value: string): string {
  return value.split(",")[0].trim();
}

/** Samples evenly across a dataset, including the newest (last) entries. */
function sampleEvenly<T>(values: T[], limit: number): T[] {
  if (values.length <= limit) return [...values];
  if (limit <= 1) return [values[values.length - 1]];
  return Array.from({ length: limit }, (_, index) =>
    values[Math.round((index * (values.length - 1)) / (limit - 1))],
  );
}

function makeQuestion(
  id: string,
  category: string,
  prompt: string,
  correct: string,
  optionPool: string[],
  fact: string,
): Question {
  const rng = createRng(hashString(id));
  const distractors = fisherYates(
    unique(optionPool).filter((value) => value !== correct),
    rng,
  ).slice(0, 3);

  for (const fallback of [
    "Not recorded in the archives",
    "None of the above",
    "Unknown to the shinobi world",
    "No such record",
  ]) {
    if (distractors.length >= 3) break;
    if (![...distractors, correct].includes(fallback)) distractors.push(fallback);
  }

  const options = fisherYates([correct, ...distractors], rng);
  return {
    id,
    category,
    prompt,
    options,
    answerIndex: options.indexOf(correct),
    fact: shortFact(fact),
  };
}

/**
 * Question bank is generated from the archives, so newly added jutsu, battles,
 * bijū, clans, villages and shinobi are picked up without editing this file.
 */
function buildQuestionBank(): Question[] {
  const questions: Question[] = [];

  const jutsuCreators = JUTSU_DATA.map((jutsu) => jutsu.creator);
  const jutsuRanks = JUTSU_DATA.map((jutsu) => jutsu.rank);
  const jutsuTypes = JUTSU_DATA.map((jutsu) => jutsu.type);
  const jutsuElements = JUTSU_DATA.map((jutsu) => jutsu.element);

  JUTSU_DATA.forEach((jutsu, index) => {
    switch (index % 4) {
      case 0:
        questions.push(
          makeQuestion(
            `jutsu-creator-${jutsu.id}`,
            "Jutsu",
            `Who is credited with creating ${jutsu.name}?`,
            jutsu.creator,
            jutsuCreators,
            `${jutsu.name} was created by ${jutsu.creator}. ${jutsu.description}`,
          ),
        );
        break;
      case 1:
        questions.push(
          makeQuestion(
            `jutsu-rank-${jutsu.id}`,
            "Jutsu",
            `What rank is ${jutsu.name}?`,
            jutsu.rank,
            jutsuRanks,
            `${jutsu.name} is a ${jutsu.rank}-rank technique. ${jutsu.description}`,
          ),
        );
        break;
      case 2:
        questions.push(
          makeQuestion(
            `jutsu-type-${jutsu.id}`,
            "Jutsu",
            `Which class does ${jutsu.name} belong to?`,
            jutsu.type,
            jutsuTypes,
            `${jutsu.name} is classified as ${jutsu.type}. ${jutsu.description}`,
          ),
        );
        break;
      default:
        questions.push(
          makeQuestion(
            `jutsu-element-${jutsu.id}`,
            "Jutsu",
            `Which chakra element is associated with ${jutsu.name}?`,
            jutsu.element,
            jutsuElements,
            `${jutsu.name} uses ${jutsu.element === "None" ? "no elemental nature" : jutsu.element + " Release"}. ${jutsu.description}`,
          ),
        );
        break;
    }
  });

  const shinobiVillages = SHINOBI_ROSTER.map((shinobi) => shinobi.village);
  const shinobiClans = SHINOBI_ROSTER.map((shinobi) => shinobi.clan);
  const shinobiRanks = SHINOBI_ROSTER.map((shinobi) => shinobi.rank);
  const shinobiSpecialties = SHINOBI_ROSTER.map((shinobi) => firstPart(shinobi.specialty));
  const allNatures = unique(SHINOBI_ROSTER.flatMap((shinobi) => shinobi.natures ?? []));

  sampleEvenly(SHINOBI_ROSTER, 12).forEach((shinobi, index) => {
    switch (index % 4) {
      case 0:
        questions.push(
          makeQuestion(
            `shinobi-village-${shinobi.id}`,
            "Shinobi",
            `Which village is ${shinobi.name} listed under?`,
            shinobi.village,
            shinobiVillages,
            `${shinobi.name}: ${shinobi.description}`,
          ),
        );
        break;
      case 1:
        questions.push(
          makeQuestion(
            `shinobi-clan-${shinobi.id}`,
            "Shinobi",
            `Which clan does ${shinobi.name} belong to?`,
            shinobi.clan,
            shinobiClans,
            `${shinobi.name} is from the ${shinobi.clan} clan. ${shinobi.description}`,
          ),
        );
        break;
      case 2:
        questions.push(
          makeQuestion(
            `shinobi-rank-${shinobi.id}`,
            "Shinobi",
            `What rank does the directory give ${shinobi.name}?`,
            shinobi.rank,
            shinobiRanks,
            `${shinobi.name}'s rank is ${shinobi.rank}. ${shinobi.description}`,
          ),
        );
        break;
      default:
        if (shinobi.natures && shinobi.natures.length > 0) {
          questions.push(
            makeQuestion(
              `shinobi-nature-${shinobi.id}`,
              "Shinobi",
              `Which chakra nature is listed for ${shinobi.name}?`,
              shinobi.natures[0],
              allNatures,
              `${shinobi.name} uses ${shinobi.natures.join(", ")} chakra. ${shinobi.description}`,
            ),
          );
        } else {
          questions.push(
            makeQuestion(
              `shinobi-specialty-${shinobi.id}`,
              "Shinobi",
              `What is ${shinobi.name} known for?`,
              firstPart(shinobi.specialty),
              shinobiSpecialties,
              `${shinobi.name}'s specialty is ${shinobi.specialty}. ${shinobi.description}`,
            ),
          );
        }
        break;
    }
  });

  const battleVictors = EPIC_BATTLES.map((battle) => battle.victor);
  const battleLocations = EPIC_BATTLES.map((battle) => battle.location);
  const battleEras = EPIC_BATTLES.map((battle) => battle.era);
  const allFighters = unique(EPIC_BATTLES.flatMap((battle) => battle.fighters.map((fighter) => fighter.name)));

  EPIC_BATTLES.forEach((battle, index) => {
    switch (index % 4) {
      case 0:
        questions.push(
          makeQuestion(
            `battle-victor-${battle.id}`,
            "Battles",
            `Who is recorded as the victor of "${battle.title}"?`,
            battle.victor,
            [...battleVictors, ...allFighters],
            `${battle.conflict}. ${battle.description}`,
          ),
        );
        break;
      case 1:
        questions.push(
          makeQuestion(
            `battle-location-${battle.id}`,
            "Battles",
            `Where did "${battle.title}" take place?`,
            battle.location,
            battleLocations,
            `The battle at ${battle.location} was fought during the ${battle.era}. ${battle.description}`,
          ),
        );
        break;
      case 2:
        questions.push(
          makeQuestion(
            `battle-era-${battle.id}`,
            "Battles",
            `In which era did "${battle.title}" occur?`,
            battle.era,
            battleEras,
            `${battle.title} belongs to the ${battle.era}. ${battle.description}`,
          ),
        );
        break;
      default:
        questions.push(
          makeQuestion(
            `battle-opponent-${battle.id}`,
            "Battles",
            `Who fought ${battle.fighters[0].name} in "${battle.title}"?`,
            battle.fighters[1].name,
            allFighters,
            `${battle.conflict} ended with: ${battle.victor}. ${battle.description}`,
          ),
        );
        break;
    }
  });

  const bijuuTails = BIJUU_CODEX.map((beast) => `${beast.tails}`);
  const bijuuHosts = BIJUU_CODEX.map((beast) => beast.jinchuriki);
  const bijuuAbilities = unique(BIJUU_CODEX.flatMap((beast) => beast.abilities));

  BIJUU_CODEX.forEach((beast, index) => {
    switch (index % 3) {
      case 0:
        questions.push(
          makeQuestion(
            `bijuu-tails-${beast.id}`,
            "Bijū",
            `How many tails does ${beast.name} have?`,
            `${beast.tails}`,
            bijuuTails,
            `${beast.description}`,
          ),
        );
        break;
      case 1:
        questions.push(
          makeQuestion(
            `bijuu-jinchuriki-${beast.id}`,
            "Bijū",
            `Who is the listed jinchuriki of ${beast.name}?`,
            beast.jinchuriki,
            bijuuHosts,
            `${beast.name}'s host is ${beast.jinchuriki}. ${beast.description}`,
          ),
        );
        break;
      default:
        questions.push(
          makeQuestion(
            `bijuu-ability-${beast.id}`,
            "Bijū",
            `Which ability is associated with ${beast.name}?`,
            beast.abilities[0] ?? "Unknown",
            bijuuAbilities,
            `${beast.name}'s abilities include ${beast.abilities.join(", ") || "unknown powers"}. ${beast.description}`,
          ),
        );
        break;
    }
  });

  const clanAbilities = CLAN_DATA.map((clan) => firstPart(clan.specialAbility));
  const clanEmblems = CLAN_DATA.map((clan) => clan.emblem);
  const clanMembers = unique(CLAN_DATA.map((clan) => clan.notableMembers[0] ?? "Unknown"));

  CLAN_DATA.forEach((clan, index) => {
    switch (index % 3) {
      case 0:
        questions.push(
          makeQuestion(
            `clan-ability-${clan.id}`,
            "Clans",
            `Which ability is the signature trait of the ${clan.name}?`,
            firstPart(clan.specialAbility),
            clanAbilities,
            `${clan.name}: ${clan.specialAbility}. ${clan.description}`,
          ),
        );
        break;
      case 1:
        questions.push(
          makeQuestion(
            `clan-emblem-${clan.id}`,
            "Clans",
            `Which emblem represents the ${clan.name}?`,
            clan.emblem,
            clanEmblems,
            `The ${clan.name}'s emblem is ${clan.emblem}. ${clan.description}`,
          ),
        );
        break;
      default:
        questions.push(
          makeQuestion(
            `clan-member-${clan.id}`,
            "Clans",
            `Which shinobi is listed among the ${clan.name}?`,
            clan.notableMembers[0] ?? "Unknown",
            clanMembers,
            `Notable ${clan.name} members include ${clan.notableMembers.join(", ")}. ${clan.description}`,
          ),
        );
        break;
    }
  });

  const villageTitles = VILLAGE_DATA.map((village) => village.leaderTitle);
  const villageLeaders = VILLAGE_DATA.map((village) => village.currentLeader);
  const villageSpecialties = VILLAGE_DATA.map((village) => firstPart(village.specialty));

  VILLAGE_DATA.forEach((village, index) => {
    switch (index % 3) {
      case 0:
        questions.push(
          makeQuestion(
            `village-title-${village.id}`,
            "Villages",
            `What is the leader of ${village.name} called?`,
            village.leaderTitle,
            villageTitles,
            `${village.name} is led by a ${village.leaderTitle}. ${village.description}`,
          ),
        );
        break;
      case 1:
        questions.push(
          makeQuestion(
            `village-leader-${village.id}`,
            "Villages",
            `Who currently leads ${village.name}?`,
            village.currentLeader,
            villageLeaders,
            `The current ${village.leaderTitle} of ${village.name} is ${village.currentLeader}. ${village.description}`,
          ),
        );
        break;
      default:
        questions.push(
          makeQuestion(
            `village-specialty-${village.id}`,
            "Villages",
            `Which technique is ${village.name} known for?`,
            firstPart(village.specialty),
            villageSpecialties,
            `${village.name} specializes in ${village.specialty}. ${village.description}`,
          ),
        );
        break;
    }
  });

  return questions;
}

const QUESTION_BANK = buildQuestionBank();

const DIFFICULTIES: {
  id: DifficultyId;
  label: string;
  count: number | null;
  countLabel: string;
  blurb: string;
}[] = [
  {
    id: "novice",
    label: "Novice",
    count: 5,
    countLabel: "5 questions",
    blurb: "A short warm-up for fresh academy students.",
  },
  {
    id: "adept",
    label: "Adept",
    count: 10,
    countLabel: "10 questions",
    blurb: "A balanced exam across every archive.",
  },
  {
    id: "kage",
    label: "Kage",
    count: null,
    countLabel: `All ${QUESTION_BANK.length} questions`,
    blurb: "Every question in the archive. No shortcuts.",
  },
];

const RANK_TITLES = [
  { min: 90, title: "Kage", note: "You carry the weight of the village. Exceptional work." },
  { min: 70, title: "Jōnin", note: "A seasoned shinobi with sharp instincts and deep knowledge." },
  { min: 50, title: "Chūnin", note: "Solid field experience — a few more scrolls to study." },
  { min: 30, title: "Genin", note: "A promising start. Review the archives and try again." },
  { min: 0, title: "Academy Student", note: "Every legend began here. The scrolls are waiting." },
];

function rankFor(percentage: number) {
  return RANK_TITLES.find((rank) => percentage >= rank.min) ?? RANK_TITLES[RANK_TITLES.length - 1];
}

export default function Quiz() {
  const reduceMotion = useReducedMotion();
  const questionBank = useMemo(() => QUESTION_BANK, []);

  const [phase, setPhase] = useState<Phase>("start");
  const [difficulty, setDifficulty] = useState<DifficultyId>("novice");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [bestScore, setBestScore] = useState(readBestScore);

  const activeDifficulty = DIFFICULTIES.find((option) => option.id === difficulty) ?? DIFFICULTIES[0];
  const total = questions.length;
  const correctCount = results.filter(Boolean).length;
  const incorrectCount = results.length - correctCount;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const progress = total > 0 ? ((currentIndex + (selected !== null ? 1 : 0)) / total) * 100 : 0;
  const currentQuestion = questions[currentIndex];

  const handleStart = () => {
    const nextAttempt = attempt + 1;
    const shuffled = fisherYates(questionBank, createRng(SHUFFLE_BASE_SEED + nextAttempt));
    const limit = activeDifficulty.count ?? shuffled.length;

    setQuestions(shuffled.slice(0, limit));
    setCurrentIndex(0);
    setSelected(null);
    setResults([]);
    setAttempt(nextAttempt);
    setPhase("playing");
  };

  const handleAnswer = (optionIndex: number) => {
    const answerIndex = questions[currentIndex]?.answerIndex;
    if (selected !== null || answerIndex === undefined) return;

    setSelected(optionIndex);
    setResults((previous) => [...previous, optionIndex === answerIndex]);
  };

  const handleNext = () => {
    if (selected === null) return;
    if (currentIndex + 1 >= total) {
      setPhase("results");
      return;
    }
    setCurrentIndex((index) => index + 1);
    setSelected(null);
  };

  const handleBackToStart = () => {
    setPhase("start");
    setSelected(null);
  };

  const rank = rankFor(percentage);

  useEffect(() => {
    if (phase !== "results" || total === 0 || percentage <= bestScore) return;
    setBestScore(percentage);
    try {
      localStorage.setItem(QUIZ_BEST_KEY, String(percentage));
    } catch {
      // Best score still persists for this session if storage is blocked.
    }
  }, [phase, percentage, total, bestScore]);

  return (
    <section className="min-h-screen bg-[#070707] px-6 md:px-12 py-16 relative overflow-hidden font-poppins">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-accent-orange/5 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{ background: "radial-gradient(circle at 50% 0%, var(--color-accent-gold) 0%, transparent 55%)" }}
      />

      <div className="relative z-10 mx-auto w-full max-w-3xl">
        <PageHeader
          eyebrow="Knowledge Test"
          title={<>NINJA KNOWLEDGE TEST</>}
          subtitle="Draw on the jutsu scrolls, war records, bijū codex and clan archives to prove you belong among the great shinobi."
          align="center"
        />

        <AnimatePresence mode="wait" initial={false}>
          {phase === "start" && (
            <motion.div
              key="quiz-start"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -16 }}
              transition={{ duration: reduceMotion ? 0 : 0.28 }}
              className="glass-panel-glow rounded-3xl p-6 md:p-10"
            >
              <h2 className="font-cinzel text-2xl font-bold tracking-wide text-white md:text-3xl">
                BEFORE YOU BEGIN
              </h2>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-white/65">
                <li className="flex gap-3">
                  <span className="font-cinzel font-bold text-accent-orange">01</span>
                  <span>Every question has four choices and exactly one correct answer.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-cinzel font-bold text-accent-orange">02</span>
                  <span>Your grade sets the length: Novice asks 5, Adept asks 10, Kage asks all {questionBank.length}.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-cinzel font-bold text-accent-orange">03</span>
                  <span>Feedback and a lore fact appear immediately. Answers cannot be changed, so choose carefully.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-cinzel font-bold text-accent-orange">04</span>
                  <span>The archive order is reshuffled on every attempt — no two runs are quite the same.</span>
                </li>
              </ul>

              {bestScore > 0 && (
                <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-accent-gold/25 bg-accent-gold/5 px-4 py-2 font-cinzel text-[10px] font-bold uppercase tracking-widest text-accent-gold">
                  <Trophy size={12} aria-hidden="true" /> Personal best: {bestScore}%
                </p>
              )}

              <div className="mt-9">
                <p id="quiz-difficulty-label" className="mb-3 text-xs font-cinzel uppercase tracking-[0.2em] text-accent-gold">
                  Select your difficulty
                </p>
                <div role="group" aria-labelledby="quiz-difficulty-label" className="grid gap-3 sm:grid-cols-3">
                  {DIFFICULTIES.map((option) => {
                    const isActive = option.id === difficulty;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setDifficulty(option.id)}
                        className={`${FOCUS_RING} rounded-2xl border p-4 text-left transition-colors ${
                          isActive
                            ? "border-accent-orange/60 bg-accent-orange/10"
                            : "border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05]"
                        }`}
                      >
                        <span className={`block font-cinzel text-lg font-bold ${isActive ? "text-accent-orange" : "text-white"}`}>
                          {option.label}
                        </span>
                        <span className="mt-1 block text-xs font-semibold text-accent-gold">{option.countLabel}</span>
                        <span className="mt-2 block text-[11px] leading-relaxed text-white/50">{option.blurb}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleStart}
                className={`${FOCUS_RING} mt-9 w-full rounded-full bg-gradient-to-r from-accent-orange to-accent-gold px-8 py-4 font-cinzel text-sm font-bold tracking-[0.2em] text-[#070707] transition-opacity hover:opacity-90`}
              >
                BEGIN THE EXAM
              </button>
            </motion.div>
          )}

          {phase === "playing" && currentQuestion && (
            <motion.div
              key={`attempt-${attempt}-question-${currentIndex}`}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -16 }}
              transition={{ duration: reduceMotion ? 0 : 0.28 }}
            >
              <div className="glass-panel-glow rounded-3xl p-6 md:p-10">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-accent-gold/30 bg-accent-gold/10 px-3 py-1 text-[10px] font-cinzel uppercase tracking-[0.2em] text-accent-gold">
                      {currentQuestion.category}
                    </span>
                    <span className="text-xs text-white/60">
                      Question {currentIndex + 1} of {total}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-semibold text-accent-orange">
                      Score: {correctCount} / {results.length}
                    </span>
                    <button
                      type="button"
                      aria-label="Restart quiz and reshuffle questions"
                      onClick={handleStart}
                      className={`${FOCUS_RING} rounded-full border border-white/10 p-2 text-white/55 transition-colors hover:border-accent-orange/50 hover:text-accent-orange`}
                    >
                      <RotateCcw size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div
                  role="progressbar"
                  aria-label="Quiz progress"
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={Math.min(total, Math.round((progress / 100) * total))}
                  className="mb-8 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
                >
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-accent-orange to-accent-gold"
                    initial={reduceMotion ? false : { width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: reduceMotion ? 0 : 0.3 }}
                  />
                </div>

                <fieldset role="group" aria-labelledby="quiz-question-label" className="m-0 border-0 p-0">
                  <legend id="quiz-question-label" className="mb-6 font-cinzel text-xl font-bold leading-snug text-white md:text-2xl">
                    {currentQuestion.prompt}
                  </legend>

                  <div className="grid gap-3">
                    {currentQuestion.options.map((option, optionIndex) => {
                      const isAnswer = optionIndex === currentQuestion.answerIndex;
                      const wasPicked = optionIndex === selected;
                      const answered = selected !== null;
                      const stateClass = answered && isAnswer
                        ? "border-emerald-400/70 bg-emerald-400/10 text-white"
                        : answered && wasPicked
                          ? "border-red-400/70 bg-red-400/10 text-white"
                          : "border-white/10 bg-white/[0.02] text-white/75 hover:border-accent-orange/50 hover:bg-accent-orange/5";

                      return (
                        <button
                          key={`${currentQuestion.id}-${optionIndex}`}
                          type="button"
                          aria-pressed={wasPicked}
                          aria-disabled={answered}
                          onClick={() => handleAnswer(optionIndex)}
                          className={`${FOCUS_RING} flex w-full items-center gap-4 rounded-xl border px-5 py-4 text-left text-sm leading-snug transition-colors ${stateClass}`}
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 font-cinzel text-xs font-bold text-accent-gold">
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                          <span className="flex-1">{option}</span>
                          {answered && isAnswer && <Check size={16} className="shrink-0 text-emerald-400" aria-hidden="true" />}
                          {answered && wasPicked && !isAnswer && <X size={16} className="shrink-0 text-red-400" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div role="status" aria-live="polite" aria-atomic="true" className="mt-6 min-h-24">
                  {selected !== null && (
                    <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                      <p
                        className={`font-cinzel text-sm font-bold tracking-wide ${
                          selected === currentQuestion.answerIndex ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        {selected === currentQuestion.answerIndex
                          ? "Correct — your chakra control holds."
                          : `Not quite. The answer was: ${currentQuestion.options[currentQuestion.answerIndex]}`}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-white/60">{currentQuestion.fact}</p>
                    </div>
                  )}
                </div>

                {selected !== null && (
                  <button
                    type="button"
                    autoFocus
                    onClick={handleNext}
                    className={`${FOCUS_RING} mt-5 w-full rounded-full bg-gradient-to-r from-accent-orange to-accent-gold px-8 py-3.5 font-cinzel text-xs font-bold tracking-[0.2em] text-[#070707] transition-opacity hover:opacity-90`}
                  >
                    {currentIndex + 1 >= total ? "SEE RESULTS" : "NEXT QUESTION"}
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {phase === "results" && (
            <motion.div
              key="quiz-results"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -16 }}
              transition={{ duration: reduceMotion ? 0 : 0.28 }}
              className="glass-panel-glow rounded-3xl p-6 text-center md:p-10"
            >
              <Trophy className="mx-auto mb-4 text-accent-gold" size={36} aria-hidden="true" />
              <p className="text-[10px] font-cinzel uppercase tracking-[0.3em] text-accent-gold">Examination complete</p>
              <h2 className="mt-2 font-cinzel text-5xl font-black tracking-wider text-white">{percentage}%</h2>
              <p className="mt-4 font-cinzel text-2xl font-bold tracking-wide text-accent-orange">{rank.title}</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/55">{rank.note}</p>
              <p className="mt-3 font-cinzel text-[11px] uppercase tracking-widest text-accent-gold">
                Personal best: {bestScore}%
                {percentage >= bestScore && percentage > 0 && " · New record"}
              </p>

              <div className="mx-auto mt-8 grid max-w-md grid-cols-3 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="font-cinzel text-2xl font-bold text-white">{total}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest text-white/60">Questions</p>
                </div>
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4">
                  <p className="font-cinzel text-2xl font-bold text-emerald-400">{correctCount}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest text-white/60">Correct</p>
                </div>
                <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-4">
                  <p className="font-cinzel text-2xl font-bold text-red-400">{incorrectCount}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest text-white/60">Incorrect</p>
                </div>
              </div>

              <p className="mt-5 text-xs text-white/55">
                Difficulty: <span className="text-accent-gold">{activeDifficulty.label}</span>
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={handleStart}
                  className={`${FOCUS_RING} inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent-orange to-accent-gold px-8 py-3.5 font-cinzel text-xs font-bold tracking-[0.2em] text-[#070707] transition-opacity hover:opacity-90`}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  RETRY QUIZ
                </button>
                <button
                  type="button"
                  onClick={handleBackToStart}
                  className={`${FOCUS_RING} rounded-full border border-white/15 px-8 py-3.5 font-cinzel text-xs font-bold tracking-[0.2em] text-white/75 transition-colors hover:border-accent-orange/50 hover:text-accent-orange`}
                >
                  CHANGE DIFFICULTY
                </button>
              </div>

              <div className="mt-10 border-t border-white/10 pt-6">
                <p className="mb-4 text-[10px] font-cinzel uppercase tracking-[0.25em] text-accent-gold">
                  Continue your research
                </p>
                <nav aria-label="Archive links" className="flex flex-wrap justify-center gap-2">
                  {[
                    { to: "/shinobi", label: "Shinobi" },
                    { to: "/jutsu", label: "Jutsu" },
                    { to: "/battles", label: "Battles" },
                    { to: "/bijuu", label: "Bijū" },
                    { to: "/clans", label: "Clans" },
                    { to: "/villages", label: "Villages" },
                  ].map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`${FOCUS_RING} rounded-full border border-white/10 bg-white/[0.02] px-4 py-2 text-xs text-white/60 transition-colors hover:border-accent-orange/40 hover:text-accent-orange`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
