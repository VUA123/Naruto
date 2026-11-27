import { SHINOBI_ROSTER } from "./shinobi";
import { JUTSU_DATA } from "./jutsu";
import { EPIC_BATTLES } from "./battles";
import { CLAN_DATA } from "./clans";
import { VILLAGE_DATA } from "./villages";
import { BIJUU_CODEX } from "./bijuu";
import { NINJA_TOOLS, SEALS, SUMMONINGS } from "./arsenal";
import { GLOSSARY_DATA } from "./glossary";
import { GALLERY_ITEMS } from "./gallery";

export type DetailKind =
  | "Shinobi"
  | "Jutsu"
  | "Battle"
  | "Clan"
  | "Village"
  | "Bijuu"
  | "Summoning"
  | "Ninja Tool"
  | "Seal"
  | "Glossary"
  | "Gallery";

export interface DetailSection {
  heading: string;
  paragraphs: string[];
}

export interface DetailStat {
  label: string;
  value: number;
}

export interface DetailEntry {
  slug: string;
  kind: DetailKind;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  image?: string;
  badges: string[];
  stats: DetailStat[];
  sections: DetailSection[];
  backPath: string;
  searchText: string;
}

const KIND_PATHS: Record<DetailKind, string> = {
  Shinobi: "/shinobi",
  Jutsu: "/jutsu",
  Battle: "/battles",
  Clan: "/clans",
  Village: "/villages",
  Bijuu: "/bijuu",
  Summoning: "/arsenal",
  "Ninja Tool": "/arsenal",
  Seal: "/arsenal",
  Glossary: "/glossary",
  Gallery: "/gallery",
};

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (slug) return slug;

  // Glossary terms and Japanese names can be entirely non-Latin. Encode their
  // code points so every entry still gets a stable, URL-safe slug.
  return `x-${Array.from(value).map((char) => char.codePointAt(0)?.toString(36) ?? "0").join("")}`;
}

function statList(stats: Record<string, number>): DetailStat[] {
  return Object.entries(stats).map(([label, value]) => ({
    label: label
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (char) => char.toUpperCase())
      .trim(),
    value,
  }));
}

function sectionsFromMarkdown(markdown: string): DetailSection[] {
  return markdown
    .split(/^###\s+/m)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const [rawHeading, ...rest] = block.split("\n");
      return {
        heading: rawHeading.trim().replace(/\*\*/g, ""),
        paragraphs: rest
          .join("\n")
          .split(/\n\s*\n/)
          .map((paragraph) =>
            paragraph
              .trim()
              .replace(/\*\*/g, "")
              .replace(/^[-*]\s+/gm, "• "),
          )
          .filter(Boolean),
      };
    });
}

function withSearchText(entry: Omit<DetailEntry, "searchText">): DetailEntry {
  return {
    ...entry,
    searchText: [
      entry.title,
      entry.subtitle,
      entry.description,
      entry.kind,
      ...entry.badges,
      ...entry.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
    ]
      .join(" ")
      .toLowerCase(),
  };
}

export const DETAIL_ENTRIES: DetailEntry[] = [
  ...SHINOBI_ROSTER.map((shinobi) =>
    withSearchText({
      slug: shinobi.id,
      kind: "Shinobi" as const,
      title: shinobi.name,
      subtitle: `${shinobi.rank} · ${shinobi.village}`,
      description: shinobi.description,
      color: shinobi.color,
      image: `/Shinobi/${shinobi.id}.jpg`,
      badges: [shinobi.clan, shinobi.rank, ...(shinobi.natures ?? []), ...shinobi.specialty.split(", ").slice(0, 3)],
      stats: statList(shinobi.stats),
      sections: [
        { heading: "Specialties", paragraphs: [shinobi.specialty] },
        { heading: "Affiliation", paragraphs: [`Clan: ${shinobi.clan}`, `Village: ${shinobi.village}`] },
      ],
      backPath: KIND_PATHS.Shinobi,
    }),
  ),
  ...JUTSU_DATA.map((jutsu) =>
    withSearchText({
      slug: jutsu.id,
      kind: "Jutsu" as const,
      title: jutsu.name,
      subtitle: `${jutsu.rank}-Rank ${jutsu.type} · ${jutsu.element === "None" ? "No Element" : `${jutsu.element} Release`}`,
      description: jutsu.description,
      color: "#ff7a18",
      badges: [jutsu.rank, jutsu.type, jutsu.element, jutsu.creator],
      stats: [],
      sections: [
        { heading: "Origins", paragraphs: [`Japanese name: ${jutsu.japaneseName}`, `Creator: ${jutsu.creator}`] },
        { heading: "Notable Users", paragraphs: [jutsu.notableUsers.join(" · ")] },
      ],
      backPath: KIND_PATHS.Jutsu,
    }),
  ),
  ...EPIC_BATTLES.map((battle) =>
    withSearchText({
      slug: battle.id,
      kind: "Battle" as const,
      title: battle.title,
      subtitle: battle.conflict,
      description: battle.description,
      color: "#d62828",
      badges: [battle.era, battle.location, `Victor: ${battle.victor}`],
      stats: [],
      sections: battle.fighters.map((fighter) => ({
        heading: `${fighter.name} — ${fighter.form}`,
        paragraphs: [
          `Ninjutsu ${fighter.stats.ninjutsu} · Taijutsu ${fighter.stats.taijutsu} · Genjutsu ${fighter.stats.genjutsu}`,
          `Intelligence ${fighter.stats.intelligence} · Stamina ${fighter.stats.stamina}`,
        ],
      })),
      backPath: KIND_PATHS.Battle,
    }),
  ),
  ...CLAN_DATA.map((clan) =>
    withSearchText({
      slug: clan.id,
      kind: "Clan" as const,
      title: clan.name,
      subtitle: clan.specialAbility,
      description: clan.description,
      color: clan.color,
      badges: [clan.emblem, clan.specialAbility],
      stats: statList(clan.stats),
      sections: [
        { heading: "Notable Members", paragraphs: [clan.notableMembers.join(" · ")] },
        { heading: "Hereditary Gift", paragraphs: [clan.specialAbility] },
      ],
      backPath: KIND_PATHS.Clan,
    }),
  ),
  ...VILLAGE_DATA.map((village) =>
    withSearchText({
      slug: village.id,
      kind: "Village" as const,
      title: village.name,
      subtitle: `${village.leaderTitle}: ${village.currentLeader}`,
      description: village.description,
      color: village.color,
      badges: [village.symbol, village.specialty, village.leaderTitle],
      stats: statList(village.stats),
      sections: [
        { heading: "Village Specialty", paragraphs: [village.specialty] },
        { heading: "Leadership", paragraphs: [`${village.leaderTitle}: ${village.currentLeader}`] },
      ],
      backPath: KIND_PATHS.Village,
    }),
  ),
  ...BIJUU_CODEX.map((bijuu) =>
    withSearchText({
      slug: bijuu.id,
      kind: "Bijuu" as const,
      title: bijuu.name,
      subtitle: `${bijuu.tails} tails · Jinchūriki: ${bijuu.jinchuriki}`,
      description: bijuu.description,
      color: bijuu.color,
      badges: [`${bijuu.tails}-Tails`, bijuu.jinchuriki, ...bijuu.abilities],
      stats: statList(bijuu.stats),
      sections: [
        { heading: "Abilities", paragraphs: [bijuu.abilities.join(" · ")] },
        { heading: "Jinchūriki", paragraphs: [bijuu.jinchuriki] },
      ],
      backPath: KIND_PATHS.Bijuu,
    }),
  ),
  ...SUMMONINGS.map((summoning) =>
    withSearchText({
      slug: `summoning-${summoning.id}`,
      kind: "Summoning" as const,
      title: summoning.name,
      subtitle: `${summoning.rank}-Rank Summon · ${summoning.region}`,
      description: summoning.description,
      color: summoning.color,
      badges: [summoning.species, summoning.region, summoning.rank, summoning.summoner],
      stats: [],
      sections: [
        { heading: "Summoner", paragraphs: [summoning.summoner] },
        { heading: "Abilities", paragraphs: [summoning.abilities.join(" · ")] },
      ],
      backPath: KIND_PATHS.Summoning,
    }),
  ),
  ...NINJA_TOOLS.map((tool) =>
    withSearchText({
      slug: `tool-${tool.id}`,
      kind: "Ninja Tool" as const,
      title: tool.name,
      subtitle: `${tool.rank}-Rank ${tool.type} · ${tool.owner}`,
      description: tool.description,
      color: tool.color,
      badges: [tool.japaneseName, tool.rank, tool.type, tool.owner],
      stats: [],
      sections: [{ heading: "Capabilities", paragraphs: tool.abilities }],
      backPath: KIND_PATHS["Ninja Tool"],
    }),
  ),
  ...SEALS.map((seal) =>
    withSearchText({
      slug: `seal-${seal.id}`,
      kind: "Seal" as const,
      title: seal.name,
      subtitle: `${seal.rank}-Rank ${seal.type} · ${seal.creator}`,
      description: seal.description,
      color: seal.color,
      badges: [seal.japaneseName, seal.rank, seal.type, seal.creator, seal.handSeals],
      stats: [],
      sections: [
        { heading: "Hand Seals", paragraphs: [seal.handSeals] },
        { heading: "Effects", paragraphs: seal.abilities },
      ],
      backPath: KIND_PATHS.Seal,
    }),
  ),
  ...GLOSSARY_DATA.map((term) =>
    withSearchText({
      slug: slugify(term.term),
      kind: "Glossary" as const,
      title: term.term,
      subtitle: `${term.category} terminology`,
      description: term.definition,
      color: "#ffb347",
      badges: [term.category],
      stats: [],
      sections: sectionsFromMarkdown(term.detailedDescription),
      backPath: KIND_PATHS.Glossary,
    }),
  ),
  ...GALLERY_ITEMS.map((item) =>
    withSearchText({
      slug: item.id,
      kind: "Gallery" as const,
      title: item.title,
      subtitle: item.category,
      description: item.description,
      color: item.color,
      image: item.image,
      badges: [item.category, "Visual Record"],
      stats: [],
      sections: [],
      backPath: KIND_PATHS.Gallery,
    }),
  ),
];

export function detailPath(entry: DetailEntry): string {
  return `${KIND_PATHS[entry.kind]}/${entry.slug}`;
}

export function findDetail(kind: DetailKind, slug: string | undefined): DetailEntry | undefined {
  if (!slug) return undefined;
  return DETAIL_ENTRIES.find((entry) => entry.kind === kind && entry.slug === slug);
}

export function relatedDetails(entry: DetailEntry, limit = 4): DetailEntry[] {
  return DETAIL_ENTRIES.filter(
    (candidate) => candidate.kind === entry.kind && candidate.slug !== entry.slug,
  ).slice(0, limit);
}
