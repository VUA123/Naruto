import { useEffect } from "react";
import { DETAIL_ENTRIES, detailPath } from "../data/details";

interface PageMeta {
  title: string;
  description: string;
}

const SITE_NAME = "Ninja Chronicles";
const DEFAULT_META: PageMeta = {
  title: `${SITE_NAME} — The Shinobi Archive`,
  description:
    "A cinematic encyclopedia of shinobi, clans, villages, jutsu, bijū, and legendary battles from the Naruto universe.",
};

const ROUTE_META: Record<string, PageMeta> = {
  "/": {
    title: `${SITE_NAME} — The Shinobi Archive`,
    description: DEFAULT_META.description,
  },
  "/shinobi": {
    title: `Shinobi Directory | ${SITE_NAME}`,
    description: "Browse the full roster of shinobi with stats, villages, clan ties, and dossiers.",
  },
  "/clans": {
    title: `Clans | ${SITE_NAME}`,
    description: "Explore the noble and legendary clans that shaped the shinobi world.",
  },
  "/villages": {
    title: `Hidden Villages | ${SITE_NAME}`,
    description: "Compare the Five Great Shinobi Countries, their leaders, and military strengths.",
  },
  "/bijuu": {
    title: `Bijū Codex | ${SITE_NAME}`,
    description: "A complete guide to the nine Tailed Beasts, their jinchūriki, and abilities.",
  },
  "/mechanics": {
    title: `Chakra & Jutsu | ${SITE_NAME}`,
    description: "Understand chakra natures, the elemental cycle, and combat classifications.",
  },
  "/timeline": {
    title: `History Timeline | ${SITE_NAME}`,
    description: "Follow the shinobi world from the Warring States Era to the modern age.",
  },
  "/dojutsu": {
    title: `Dojutsu | ${SITE_NAME}`,
    description: "An interactive guide to the Sharingan, Byakugan, Rinnegan, and their evolutions.",
  },
  "/jutsu": {
    title: `Jutsu Library | ${SITE_NAME}`,
    description: "Search techniques by rank, class, and chakra nature across the ninja world.",
  },
  "/arsenal": {
    title: `Ninja Arsenal | ${SITE_NAME}`,
    description: "Summoning contracts, legendary weapons, and fūinjutsu seals catalogued in one place.",
  },
  "/battles": {
    title: `Epic Battles | ${SITE_NAME}`,
    description: "Relive the clashes that decided the fate of the shinobi world.",
  },
  "/compare": {
    title: `Compare Shinobi | ${SITE_NAME}`,
    description: "Place any two shinobi side by side and compare their combat statistics.",
  },
  "/quiz": {
    title: `Ninja Quiz | ${SITE_NAME}`,
    description: "Test your knowledge of shinobi, jutsu, clans, and tailed beasts.",
  },
  "/gallery": {
    title: `Gallery | ${SITE_NAME}`,
    description: "Visual dossiers of the environments, symbols, and ideals of the ninja world.",
  },
  "/glossary": {
    title: `Glossary | ${SITE_NAME}`,
    description: "A searchable glossary of shinobi terminology and concepts.",
  },
  "/saved": {
    title: `Saved Records | ${SITE_NAME}`,
    description: "Your bookmarked dossiers and archive progress.",
  },
};

function setMeta(selector: "name" | "property", key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${selector}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(selector, key);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

function resolveMeta(pathname: string): PageMeta {
  const path = pathname.replace(/\/+$/, "") || "/";

  const detail = DETAIL_ENTRIES.find((entry) => detailPath(entry) === path);
  if (detail) {
    return {
      title: `${detail.title} | ${SITE_NAME}`,
      description: detail.description.slice(0, 155),
    };
  }

  if (ROUTE_META[path]) return ROUTE_META[path];

  const parent = Object.keys(ROUTE_META).find(
    (route) => route !== "/" && path.startsWith(`${route}/`),
  );
  return parent ? ROUTE_META[parent] : DEFAULT_META;
}

/** Keeps browser tabs, link previews, and social shares in sync with the route. */
export default function usePageMeta(pathname: string) {
  useEffect(() => {
    const { title, description } = resolveMeta(pathname);
    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
  }, [pathname]);
}
