import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, ShieldAlert } from "lucide-react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import PageHeader from "../components/PageHeader";
import { GALLERY_ITEMS } from "../data/gallery";
import type { GalleryItem } from "../data/gallery";

interface GalleryProps {
  onSelectBackground: (item: GalleryItem | null) => void;
  activeBgId: string | null;
}

export default function Gallery({ onSelectBackground, activeBgId }: GalleryProps) {
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!selectedItem) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedItem(null);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selectedItem]);

  const handleSetBackground = (item: GalleryItem) => {
    onSelectBackground(item);
    setSelectedItem(null); // Close modal after selection
  };

  return (
    <section id="gallery" className="py-24 px-6 md:px-12 bg-[#070707] relative overflow-hidden">
      {/* Absolute background decorations */}
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/5 to-transparent" />

      <div className="max-w-7xl mx-auto relative z-10">
        <PageHeader
          eyebrow="Visual Archive"
          title="LEGENDARY ENCOUNTERS"
          subtitle="Peruse our collection of abstract visual symbols representing the most historic clashes, philosophies, and monuments of the Ninja world."
          align="center"
        />

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {GALLERY_ITEMS.map((item) => {
            const isActive = activeBgId === item.id;
            return (
              <motion.div
                key={item.id}
                whileHover={{ y: reducedMotion ? 0 : -6 }}
                onClick={() => setSelectedItem(item)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedItem(item);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Open dossier for ${item.title}`}
                className={`glass-panel rounded-2xl overflow-hidden h-80 relative cursor-pointer group border flex flex-col justify-between p-8 transition-colors ${
                  isActive ? "border-accent-orange" : "border-white/5"
                }`}
              >
                {/* Blur color circle behind */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at center, ${item.color}30 0%, transparent 70%)`,
                  }}
                />

                {/* Real Image background on hover */}
                {item.image && (
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none bg-cover bg-center z-0 scale-105 group-hover:scale-100 transition-transform duration-700"
                    style={{
                      backgroundImage: `url(${item.image})`,
                    }}
                  />
                )}

                {/* Category */}
                <div className="flex justify-between items-center text-[10px] font-cinzel text-white/40 tracking-widest uppercase relative z-10">
                  <span>{item.category}</span>
                  <div className="flex items-center gap-1.5">
                    {isActive && (
                      <span className="text-accent-orange text-[9px] tracking-wider uppercase font-semibold flex items-center gap-1">
                        <ShieldAlert size={10} /> ACTIVE BG
                      </span>
                    )}
                    <Eye size={12} className="opacity-0 group-hover:opacity-100 group-hover:text-accent-orange transition-all duration-300" />
                  </div>
                </div>

                {/* Central Symbol */}
                <div
                  className="w-24 h-24 rounded-full border border-white/5 flex items-center justify-center text-4xl self-center bg-white/2 shadow-[0_0_20px_rgba(255,255,255,0.02)] group-hover:scale-110 group-hover:rotate-12 transition-all duration-300 relative z-10"
                  style={{
                    boxShadow: `0 0 30px ${item.color}10`,
                    borderColor: `${item.color}20`
                  }}
                >
                  {item.symbol}
                </div>

                {/* Title Block */}
                <div className="border-t border-white/5 pt-4 relative z-10">
                  <h3 className="font-cinzel text-lg font-bold text-white tracking-wider group-hover:text-accent-orange transition-colors">
                    {item.title}
                  </h3>
                  <span className="text-[10px] font-poppins text-white/30 tracking-wider uppercase block mt-1">
                    CLASSIFIED FILES ➔
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Lightbox / Details Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070707]/90 backdrop-blur-md"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedItem(null);
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="gallery-detail-title"
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.9 }}
              className="glass-panel-glow w-full max-w-lg rounded-2xl overflow-hidden relative p-8 md:p-10"
              style={{
                backgroundImage: selectedItem.image ? `linear-gradient(to bottom, rgba(7,7,7,0.85), rgba(7,7,7,0.95)), url(${selectedItem.image})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center"
              }}
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close gallery details"
                className="absolute top-4 right-4 w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors text-white/70 hover:text-white cursor-pointer"
              >
                ✕
              </button>

              <div className="flex flex-col items-center text-center">
                <div
                  className="w-20 h-20 rounded-full border border-white/5 flex items-center justify-center text-3xl bg-white/2 mb-6"
                  style={{
                    boxShadow: `0 0 40px ${selectedItem.color}30`,
                    borderColor: `${selectedItem.color}30`
                  }}
                >
                  {selectedItem.symbol}
                </div>

                <span className="text-[10px] font-cinzel text-accent-gold tracking-[0.3em] uppercase block mb-1">
                  {selectedItem.category}
                </span>

                <h3 id="gallery-detail-title" className="text-2xl font-bold font-cinzel text-white tracking-wider mb-4">
                  {selectedItem.title}
                </h3>

                <p className="text-sm text-white/70 font-poppins leading-relaxed mb-6">
                  {selectedItem.description}
                </p>

                {/* Set Background Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSetBackground(selectedItem)}
                  className="px-6 py-2.5 rounded-full border text-xs font-cinzel tracking-widest uppercase font-bold cursor-pointer transition-colors shadow-lg mt-2 mb-6"
                  style={{
                    borderColor: selectedItem.color,
                    backgroundColor: `${selectedItem.color}15`,
                    color: "#ffffff"
                  }}
                >
                  Set as Home Background
                </motion.button>

                <div className="w-16 h-[1px]" style={{ backgroundColor: selectedItem.color }} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
