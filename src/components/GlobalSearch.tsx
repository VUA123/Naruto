import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, CornerDownLeft, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DETAIL_ENTRIES, detailPath } from "../data/details";
import type { DetailEntry } from "../data/details";
import { useReducedMotion } from "../hooks/useReducedMotion";

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

function scoreEntry(entry: DetailEntry, query: string): number {
  const title = entry.title.toLowerCase();
  const badges = entry.badges.join(" ").toLowerCase();

  if (title === query) return 100;
  if (title.startsWith(query)) return 80;
  if (title.includes(query)) return 60;
  if (badges.includes(query)) return 40;
  if (entry.subtitle.toLowerCase().includes(query)) return 30;
  if (entry.searchText.includes(query)) return 10;
  return 0;
}

export default function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) {
      return DETAIL_ENTRIES.filter((entry) =>
        ["Shinobi", "Jutsu", "Battle", "Bijuu", "Glossary"].includes(entry.kind),
      ).slice(0, 8);
    }

    return DETAIL_ENTRIES.map((entry) => ({ entry, score: scoreEntry(entry, term) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
      .slice(0, 9)
      .map(({ entry }) => entry);
  }, [query]);

  useEffect(() => setActiveIndex(0), [query]);

  useEffect(() => {
    if (!isOpen) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      previouslyFocused.current?.focus?.();
    };
  }, [isOpen]);

  const handleSelect = (entry: DetailEntry) => {
    onClose();
    navigate(detailPath(entry));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (results.length ? (index + 1) % results.length : 0));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (results.length ? (index - 1 + results.length) % results.length : 0));
      return;
    }
    if (event.key === "Enter" && results[activeIndex]) {
      event.preventDefault();
      handleSelect(results[activeIndex]);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.18 }}
          className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-[12vh] bg-[#070707]/90 backdrop-blur-md"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Global archive search"
            initial={{ opacity: 0, y: reducedMotion ? 0 : -16, scale: reducedMotion ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -10, scale: reducedMotion ? 1 : 0.98 }}
            transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
            className="glass-panel-glow w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl"
            data-lenis-prevent
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
              <span className="archive-eyebrow">Global Archive Search</span>
              <span className="text-[9px] font-cinzel tracking-[0.2em] uppercase text-white/55">
                {results.length} {results.length === 1 ? "record" : "records"}
              </span>
            </div>

            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <Search size={18} className="text-accent-orange shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search shinobi, jutsu, battles, clans, terms..."
                aria-label="Search the archive"
                aria-controls="global-search-results"
                aria-activedescendant={results[activeIndex] ? `search-result-${results[activeIndex].slug}` : undefined}
                className="flex-1 bg-transparent text-sm md:text-base font-poppins text-white placeholder-white/30 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div id="global-search-results" role="listbox" aria-label="Search results" className="max-h-[55vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-12 text-center">
                  <Search size={28} className="text-white/15" aria-hidden="true" />
                  <p className="text-sm text-white/55 font-poppins">
                    No classified records match “{query}”.
                  </p>
                  <p className="text-[10px] font-cinzel tracking-[0.2em] uppercase text-white/55">
                    Try a name, clan, village or technique
                  </p>
                </div>
              ) : (
                results.map((entry, index) => (
                  <button
                    key={`${entry.kind}-${entry.slug}`}
                    id={`search-result-${entry.slug}`}
                    type="button"
                    role="option"
                    aria-selected={index === activeIndex}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => handleSelect(entry)}
                    className={`w-full text-left flex items-center gap-4 px-4 py-3.5 rounded-xl transition-colors cursor-pointer ${
                      index === activeIndex ? "bg-accent-orange/15 border border-accent-orange/30" : "border border-transparent hover:bg-white/5"
                    }`}
                  >
                    <span className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-cinzel font-bold shrink-0 bg-white/5 border border-white/10" style={{ color: entry.color }}>
                      {entry.kind.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-cinzel font-bold text-white truncate">{entry.title}</span>
                      <span className="block text-[11px] text-white/55 font-poppins truncate">{entry.subtitle}</span>
                    </span>
                    <span className="text-[9px] font-cinzel tracking-widest uppercase text-white/55 border border-white/10 rounded-full px-2 py-1 shrink-0">
                      {entry.kind}
                    </span>
                  </button>
                ))
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-3 text-[10px] text-white/55 font-cinzel tracking-wider uppercase">
              <span className="flex items-center gap-2">
                <ArrowUp size={12} aria-hidden="true" />
                <ArrowDown size={12} aria-hidden="true" /> Navigate
              </span>
              <span className="flex items-center gap-2">
                <CornerDownLeft size={12} aria-hidden="true" /> Open record
              </span>
              <span className="hidden sm:inline">ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
