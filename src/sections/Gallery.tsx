import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Eye, X } from "lucide-react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import usePointerSpotlight from "../hooks/usePointerSpotlight";
import PageHeader from "../components/PageHeader";
import Sigil from "../components/Sigil";
import { GALLERY_ITEMS } from "../data/gallery";

interface GalleryProps {
  onSelectBackground: (item: null | (typeof GALLERY_ITEMS)[number]) => void;
  activeBgId: string | null;
}

export default function Gallery({ onSelectBackground, activeBgId }: GalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();
  const spotlight = usePointerSpotlight();
  const selectedItem = selectedIndex === null ? null : GALLERY_ITEMS[selectedIndex];

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedIndex(null);
      if (event.key === "ArrowRight") {
        setSelectedIndex((current) =>
          current === null ? null : (current + 1) % GALLERY_ITEMS.length,
        );
      }
      if (event.key === "ArrowLeft") {
        setSelectedIndex((current) =>
          current === null ? null : (current - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length,
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selectedIndex]);

  const setBackground = () => {
    if (!selectedItem) return;
    onSelectBackground(selectedItem);
    setSelectedIndex(null);
  };

  return (
    <section id="gallery" className="py-24 px-6 md:px-12 bg-[#070707] relative overflow-hidden">
      <div className="absolute bottom-0 left-0 h-[1px] w-full bg-gradient-to-r from-transparent via-white/5 to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <PageHeader
          eyebrow="Visual Archive"
          title="LEGENDARY ENCOUNTERS"
          subtitle="A curated collection of the environments, techniques, and symbols that define the ninja world."
          align="center"
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY_ITEMS.map((item, index) => {
            const isActive = activeBgId === item.id;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: reducedMotion ? 0 : 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: reducedMotion ? 0 : index * 0.05 }}
                className="pointer-spotlight relative h-[22rem] overflow-hidden rounded-2xl border border-white/8"
                {...spotlight}
              >
                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`Open ${item.title} in the lightbox`}
                  className="group absolute inset-0 h-full w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-orange"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.07]"
                    />
                  ) : (
                    <span
                      className="absolute inset-0 flex items-center justify-center"
                      style={{ background: `radial-gradient(circle at 50% 40%, ${item.color}38, #0b0b0c 70%)` }}
                    >
                      <Sigil
                        name={item.sigil}
                        size={72}
                        className="opacity-40 transition-transform duration-500 group-hover:rotate-6 group-hover:opacity-70"
                        style={{ color: item.color }}
                      />
                    </span>
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/50 to-transparent" />
                  <span className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
                    <span className="text-[10px] font-cinzel font-bold uppercase tracking-[0.2em] text-white/65">
                      {item.category}
                    </span>
                    {isActive && (
                      <span className="flex items-center gap-1 rounded-full border border-accent-orange/40 bg-[#070707]/70 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-accent-orange backdrop-blur-sm">
                        <Check size={10} /> Home bg
                      </span>
                    )}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-6">
                    <span className="flex items-center gap-2 text-[10px] font-cinzel uppercase tracking-[0.2em] text-accent-gold/80">
                      <Eye size={11} /> View dossier
                    </span>
                    <span className="mt-2 block font-cinzel text-xl font-bold tracking-wide text-white">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-white/55">
                      {item.description.slice(0, 90)}…
                    </span>
                  </span>
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedIndex(null);
            }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#040404]/95 p-4 backdrop-blur-xl"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="gallery-lightbox-title"
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.96 }}
              className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0c] shadow-2xl"
            >
              <div className="relative h-[45vh] min-h-[220px] shrink-0 overflow-hidden bg-black">
                {selectedItem.image ? (
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.title}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div
                    className="flex h-full items-center justify-center"
                    style={{ background: `radial-gradient(circle, ${selectedItem.color}35, #0b0b0c 70%)` }}
                  >
                    <Sigil name={selectedItem.sigil} size={96} style={{ color: selectedItem.color }} />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Close lightbox"
                  className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/80 backdrop-blur-sm transition-colors hover:text-white"
                >
                  <X size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIndex((selectedIndex! - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)}
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/80 backdrop-blur-sm transition-colors hover:text-white"
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIndex((selectedIndex! + 1) % GALLERY_ITEMS.length)}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/80 backdrop-blur-sm transition-colors hover:text-white"
                >
                  <ArrowRight size={18} />
                </button>
                <span className="absolute bottom-4 right-4 rounded-full border border-white/10 bg-black/60 px-3 py-1 font-cinzel text-[10px] font-bold tracking-widest text-white/70 backdrop-blur-sm">
                  {String(selectedIndex! + 1).padStart(2, "0")} / {String(GALLERY_ITEMS.length).padStart(2, "0")}
                </span>
              </div>

              <div className="overflow-y-auto p-6 md:p-8">
                <span className="text-[10px] font-cinzel font-bold uppercase tracking-[0.22em] text-accent-gold/80">
                  {selectedItem.category}
                </span>
                <h3 id="gallery-lightbox-title" className="mt-2 font-cinzel text-2xl font-bold text-white md:text-3xl">
                  {selectedItem.title}
                </h3>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/60">{selectedItem.description}</p>
                <button
                  type="button"
                  onClick={setBackground}
                  className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-accent-orange/45 bg-accent-orange/10 px-6 py-3 font-cinzel text-[11px] font-bold uppercase tracking-widest text-accent-orange transition-colors hover:bg-accent-orange/20"
                >
                  {activeBgId === selectedItem.id ? <Check size={14} /> : <Sigil name="leaf" size={14} />}
                  {activeBgId === selectedItem.id ? "Current home background" : "Set as home background"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
