import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Shinobi } from "../data/shinobi";
import { ArrowRight, Sparkles, MapPin, Award, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "../hooks/useReducedMotion";

interface CharacterCardProps {
  shinobi: Shinobi;
}

export default function CharacterCard({ shinobi }: CharacterCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    closeButtonRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", handleEscape);
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);
  const initials = shinobi.name
    .replace(/\(.*?\)/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left - width / 2;
    const mouseY = e.clientY - rect.top - height / 2;
    // Map mouse position to a subtle degree rotation
    setRotateX(-(mouseY / (height / 2)) * 6);
    setRotateY((mouseX / (width / 2)) * 6);
    card.style.setProperty("--spot-x", `${(e.clientX - rect.left) / width * 100}%`);
    card.style.setProperty("--spot-y", `${(e.clientY - rect.top) / height * 100}%`);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    cardRef.current?.style.setProperty("--spot-x", "50%");
    cardRef.current?.style.setProperty("--spot-y", "50%");
  };

  return (
    <>
      <motion.div
        ref={cardRef}
        onMouseMove={reducedMotion ? undefined : handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => setIsOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsOpen(true);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Open dossier for ${shinobi.name}`}
        style={{
          transformStyle: "preserve-3d",
          transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transition: reducedMotion ? "none" : "transform 0.18s ease-out",
        }}
        className="glass-panel-glow pointer-spotlight relative flex h-[420px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl p-6 group"
      >
        {/* Glow Background Effect */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(circle at center, ${shinobi.color}15 0%, transparent 70%)`,
          }}
        />

        {/* Top Header info */}
        <div className="flex justify-between items-start z-10" style={{ transform: "translateZ(30px)" }}>
          <span className="text-[10px] text-white/55 tracking-[0.2em] uppercase font-cinzel font-semibold">
            {shinobi.rank}
          </span>
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs border border-white/5 font-cinzel font-bold text-white/80"
            style={{ backgroundColor: `${shinobi.color}20` }}
          >
            {shinobi.name[0]}
          </div>
        </div>

        {/* Avatar - Cinematic abstract graphics or character image */}
        <div
          className="w-full h-44 rounded-xl flex items-center justify-center relative overflow-hidden my-4 border border-white/5 bg-white/2"
          style={{ transform: "translateZ(10px)" }}
        >
          {!imgError ? (
            <img
              src={`/Shinobi/${shinobi.id}.jpg`}
              alt={shinobi.name}
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4"
              style={{
                background: `radial-gradient(circle at 50% 35%, ${shinobi.color}22 0%, rgba(10,10,12,0.92) 72%)`,
              }}
            >
              <div
                className="w-16 h-16 rounded-full border flex items-center justify-center font-cinzel font-black text-2xl text-white/90"
                style={{
                  borderColor: `${shinobi.color}66`,
                  backgroundColor: `${shinobi.color}18`,
                  boxShadow: `0 0 28px ${shinobi.color}26`,
                }}
                aria-hidden="true"
              >
                {initials}
              </div>
              <div className="text-center">
                <span className="block text-[9px] font-cinzel tracking-[0.22em] uppercase text-white/60">
                  {shinobi.clan}
                </span>
                <span className="block mt-1 text-[8px] font-poppins tracking-[0.18em] uppercase text-white/55">
                  Visual record pending
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Info Area */}
        <div className="z-10 flex flex-col gap-1" style={{ transform: "translateZ(40px)" }}>
          <h3 className="text-xl font-bold font-cinzel tracking-wider text-white transition-all duration-300 group-hover:text-accent-orange">
            {shinobi.name}
          </h3>
          <p className="text-xs text-white/65 font-poppins line-clamp-2 mt-1 leading-relaxed">
            {shinobi.description}
          </p>
        </div>

        {/* Click to expand hover hint */}
        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 font-cinzel text-[10px] tracking-widest text-white/60">
          <span>CLAN: {shinobi.clan.toUpperCase()}</span>
          <span className="flex items-center gap-1 text-accent-orange transition-colors group-hover:text-accent-gold">
            DETAILS{" "}
            <ArrowRight
              size={11}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </span>
        </div>
      </motion.div>

      {/* Expanded Modal */}
      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070707]/90 backdrop-blur-md"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setIsOpen(false);
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={`character-detail-${shinobi.id}`}
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.9, y: reducedMotion ? 0 : 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.9, y: reducedMotion ? 0 : 20 }}
              className="glass-panel-glow w-full max-w-2xl rounded-2xl overflow-hidden relative"
            >
              {/* Close Button */}
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close character details"
                className="absolute top-4 right-4 w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors text-white/70 hover:text-white cursor-pointer"
              >
                <X size={16} aria-hidden="true" />
              </button>

              {/* Modal Banner decoration */}
              <div
                className="h-3 bg-gradient-to-r"
                style={{
                  backgroundImage: `linear-gradient(to right, ${shinobi.color}, var(--color-accent-gold))`,
                }}
              />

              <div className="p-8 md:p-10">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-16 h-16 rounded-full border overflow-hidden bg-white/5 flex-shrink-0 flex items-center justify-center"
                      style={{ borderColor: `${shinobi.color}40` }}
                    >
                      {!imgError ? (
                        <img
                          src={`/Shinobi/${shinobi.id}.jpg`}
                          alt={shinobi.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <span
                          className="font-cinzel font-black text-lg"
                          style={{ color: shinobi.color }}
                          aria-hidden="true"
                        >
                          {initials}
                        </span>
                      )}
                    </div>
                    <div>
                      <span
                        className="text-xs font-cinzel tracking-widest uppercase px-2 py-1 rounded border border-white/5 inline-block mb-2"
                        style={{
                          backgroundColor: `${shinobi.color}10`,
                          borderColor: `${shinobi.color}30`,
                          color: shinobi.color,
                        }}
                      >
                        {shinobi.rank}
                      </span>
                      <h2 id={`character-detail-${shinobi.id}`} className="text-3xl font-bold font-cinzel tracking-wider text-white">
                        {shinobi.name}
                      </h2>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 text-xs text-white/65 font-poppins">
                    <span className="flex items-center gap-1.5">
                      <Award size={14} className="text-accent-orange" /> Clan:{" "}
                      <strong className="text-white">{shinobi.clan}</strong>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin size={14} className="text-accent-orange" /> Village:{" "}
                      <strong className="text-white">{shinobi.village}</strong>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column Description */}
                  <div>
                    <h4 className="font-cinzel text-xs text-accent-gold tracking-widest uppercase mb-3">
                      BACKGROUND
                    </h4>
                    <p className="text-sm text-white/70 leading-relaxed mb-6">
                      {shinobi.description}
                    </p>

                    <h4 className="font-cinzel text-xs text-accent-gold tracking-widest uppercase mb-3">
                      SPECIAL JUTSU & SPECIALTY
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {shinobi.specialty.split(", ").map((spec, i) => (
                        <span
                          key={i}
                          className="text-xs bg-white/5 border border-white/10 px-3 py-1 rounded-full text-white/80 font-poppins"
                        >
                          <Sparkles size={10} aria-hidden="true" /> {spec}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Right Column Stats */}
                  <div className="bg-white/2 rounded-xl border border-white/5 p-6">
                    <h4 className="font-cinzel text-xs text-accent-gold tracking-widest uppercase mb-4 flex items-center gap-1.5">
                      <Sparkles size={14} /> JUTSU STATISTICS
                    </h4>
                    <div className="flex flex-col gap-4">
                      {[
                        { label: "Ninjutsu", value: shinobi.stats.ninjutsu },
                        { label: "Taijutsu", value: shinobi.stats.taijutsu },
                        { label: "Genjutsu", value: shinobi.stats.genjutsu },
                        { label: "Intelligence", value: shinobi.stats.intelligence },
                        { label: "Stamina", value: shinobi.stats.stamina },
                      ].map((stat, i) => (
                        <div key={i}>
                          <div className="flex justify-between text-xs text-white/60 mb-1">
                            <span>{stat.label}</span>
                            <span>{stat.value}/100</span>
                          </div>
                          <div className="h-[4px] bg-white/10 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: "0%" }}
                              animate={{ width: `${stat.value}%` }}
                              transition={{ duration: 0.8, ease: "easeOut" }}
                              className="h-full bg-gradient-to-r"
                              style={{
                                backgroundImage: `linear-gradient(to right, ${shinobi.color}, var(--color-accent-gold))`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-8 md:px-10 pb-8 md:pb-10 -mt-4">
                <Link
                  to={`/shinobi/${shinobi.id}`}
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-2 text-[10px] font-cinzel tracking-widest uppercase text-accent-orange hover:text-white transition-colors border-t border-white/5 pt-5 w-full"
                >
                  Open full dossier <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
