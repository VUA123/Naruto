import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Search } from "lucide-react";
import { GLOSSARY_DATA } from "../data/glossary";
import { DETAIL_ENTRIES, detailPath } from "../data/details";
import PageHeader from "../components/PageHeader";

const CATEGORIES = ["All", "General", "Jutsu", "Ranks", "World"] as const;

export default function GlossaryIndex() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const terms = useMemo(() => {
    const query = search.trim().toLowerCase();
    return DETAIL_ENTRIES.filter(
      (entry) =>
        entry.kind === "Glossary" &&
        (category === "All" || entry.badges.includes(category)) &&
        (!query || entry.searchText.includes(query)),
    );
  }, [search, category]);

  return (
    <section className="py-16 px-6 md:px-12 bg-[#070707] min-h-screen">
      <div className="max-w-5xl mx-auto">
        <PageHeader
          eyebrow="Shinobi Dictionary"
          title={<>THE INDEX OF <span className="text-accent-orange">KNOWLEDGE</span></>}
          subtitle={`${GLOSSARY_DATA.length} classified terms from the shinobi world. Select any entry for its full dossier.`}
          align="left"
        />

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search the dictionary..."
              aria-label="Search glossary terms"
              className="w-full bg-[#111111] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm font-poppins text-white placeholder-white/30 focus:outline-none focus:border-accent-orange/50"
            />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`px-4 py-2 rounded-full text-[10px] font-cinzel tracking-widest uppercase border cursor-pointer transition-colors ${
                  category === item
                    ? "bg-accent-orange/15 border-accent-orange text-accent-orange"
                    : "bg-white/2 border-white/10 text-white/50 hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {terms.map((entry) => (
            <li key={entry.slug}>
              <Link
                to={detailPath(entry)}
                className="glass-panel rounded-xl px-5 py-4 flex items-center gap-3 group hover:border-accent-orange/40 transition-colors"
              >
                <BookOpen size={16} className="text-accent-gold shrink-0" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block font-cinzel text-sm text-white group-hover:text-accent-orange transition-colors truncate">{entry.title}</span>
                  <span className="block text-[10px] text-white/55 font-poppins truncate">{entry.subtitle}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {terms.length === 0 && (
          <p className="text-center text-white/55 text-sm font-poppins py-12">No terms match that search.</p>
        )}
      </div>
    </section>
  );
}
