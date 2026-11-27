import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown, BookOpen, Search } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import GlobalSearch from "./GlobalSearch";
import Sigil from "./Sigil";
import {
  getVillageTheme,
  hexToRgbTriplet,
  VILLAGE_THEMES,
  VILLAGE_THEME_EVENT,
  VILLAGE_THEME_STORAGE_KEY,
} from "../data/themes";

const PRIMARY_NAV_ITEMS = [
  { id: "/", label: "Home" },
  { id: "/shinobi", label: "Shinobi" },
  { id: "/timeline", label: "History" }
];

const COMPENDIUM_NAV_ITEMS = [
  { id: "/clans", label: "Clans" },
  { id: "/villages", label: "Villages" },
  { id: "/bijuu", label: "Bijuu Codex" },
  { id: "/mechanics", label: "Chakra & Jutsu" },
  { id: "/dojutsu", label: "Eye Techniques" },
  { id: "/jutsu", label: "Jutsu Library" },
  { id: "/arsenal", label: "Ninja Arsenal" },
  { id: "/battles", label: "Epic Battles" },
  { id: "/compare", label: "Compare Shinobi" },
  { id: "/quiz", label: "Ninja Quiz" },
  { id: "/gallery", label: "Gallery" },
  { id: "/saved", label: "Saved Records" }
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const activePath = location.pathname;

  const [activeTheme, setActiveTheme] = useState(() => {
    try {
      return getVillageTheme(localStorage.getItem(VILLAGE_THEME_STORAGE_KEY)).name;
    } catch {
      return VILLAGE_THEMES[0].name;
    }
  });

  const applyTheme = (themeName: string) => {
    const theme = getVillageTheme(themeName);
    const root = document.documentElement.style;
    root.setProperty("--color-accent-orange", theme.color);
    root.setProperty("--color-accent-gold", theme.secondary);
    root.setProperty("--accent-rgb", hexToRgbTriplet(theme.color));
    root.setProperty("--accent-secondary-rgb", hexToRgbTriplet(theme.secondary));
    try {
      localStorage.setItem(VILLAGE_THEME_STORAGE_KEY, theme.name);
    } catch {
      // Theme still applies for this session if storage is unavailable.
    }
    setActiveTheme(theme.name);
    window.dispatchEvent(new Event(VILLAGE_THEME_EVENT));
  };

  useEffect(() => {
    applyTheme(activeTheme);
  }, [activeTheme]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  // Check if any compendium route is currently active
  const isCompendiumActive = COMPENDIUM_NAV_ITEMS.some(item => item.id === activePath);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 before:absolute before:inset-x-0 before:top-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-accent-orange/60 before:to-transparent ${
          scrolled || activePath !== "/"
            ? "bg-[#070707]/90 backdrop-blur-md py-4 border-b border-white/5 shadow-lg"
            : "bg-transparent py-6"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center gap-8 md:gap-12">
          {/* Logo */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex shrink-0 items-center gap-3 group"
          >
            <span className="font-cinzel text-accent-orange font-black text-2xl tracking-wider transition-all duration-300 group-hover:text-accent-gold accent-text-glow">
              NINJA
            </span>
            <span className="font-cinzel text-white text-base tracking-[0.25em] border-l border-white/20 pl-3">
              CHRONICLES
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            <ul className="flex items-center gap-8">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.id}
                    aria-current={activePath === item.id ? "page" : undefined}
                    className={`font-cinzel text-sm tracking-widest uppercase transition-colors relative py-2 ${
                      activePath === item.id
                        ? "text-accent-orange font-semibold"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    {item.label}
                    {activePath === item.id && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-accent-orange to-accent-gold"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                </li>
              ))}

              {/* Compendium Dropdown Trigger */}
              <li
                onMouseEnter={() => setDropdownOpen(true)}
                onMouseLeave={() => setDropdownOpen(false)}
                className="relative"
              >
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={dropdownOpen}
                  onClick={() => setDropdownOpen((open) => !open)}
                  className={`font-cinzel text-sm tracking-widest uppercase transition-colors py-2 flex items-center gap-1.5 cursor-pointer ${
                    isCompendiumActive || dropdownOpen
                      ? "text-accent-orange font-semibold"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <BookOpen size={14} />
                  Compendium
                  <motion.div
                    animate={{ rotate: dropdownOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown size={14} />
                  </motion.div>
                  {isCompendiumActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-accent-orange to-accent-gold"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.ul
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="absolute left-0 mt-2 w-56 bg-[#070707]/95 border border-white/10 rounded-2xl p-3 shadow-2xl backdrop-blur-md flex flex-col gap-1"
                    >
                      {COMPENDIUM_NAV_ITEMS.map((subItem) => (
                        <li key={subItem.id}>
                          <Link
                            to={subItem.id}
                            onClick={() => setDropdownOpen(false)}
                            className={`font-cinzel text-xs tracking-widest uppercase block px-4 py-2.5 rounded-xl transition-all ${
                              activePath === subItem.id
                                ? "bg-accent-orange/10 text-accent-orange font-bold border-l-2 border-accent-orange pl-3.5"
                                : "text-white/65 hover:text-white hover:bg-white/5"
                            }`}
                          >
                            {subItem.label}
                          </Link>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </li>
            </ul>

            {/* Global archive search */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open global search (Ctrl+K)"
              title="Search archive (Ctrl+K)"
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/3 px-3 py-2 text-white/60 hover:border-accent-orange/40 hover:text-accent-orange transition-colors cursor-pointer"
            >
              <Search size={17} aria-hidden="true" />
              <kbd className="hidden xl:inline text-[9px] font-cinzel tracking-wider border border-white/10 rounded px-1.5 py-0.5 text-white/35">
                CTRL K
              </kbd>
            </button>

            {/* Village Allegiance Selector */}
            <div className="h-5 w-[1px] bg-white/10" />
            <div className="flex items-center gap-1 bg-white/2 border border-white/5 px-1.5 py-1 rounded-full">
              {VILLAGE_THEMES.map((t) => {
                const isActive = activeTheme === t.name;
                return (
                  <motion.button
                    key={t.name}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => applyTheme(t.name)}
                    title={`Align with Hidden ${t.name}`}
                    aria-label={`Align with Hidden ${t.name}`}
                    aria-pressed={isActive}
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs cursor-pointer transition-colors ${
                      isActive ? "bg-white/10 border border-white/20" : "opacity-40 hover:opacity-100"
                    }`}
                  >
                    <Sigil name={t.sigil} size={13} style={{ color: isActive ? t.color : undefined }} />
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="md:hidden text-white/70 hover:text-accent-orange transition-colors"
              aria-label="Open global search"
            >
              <Search size={21} aria-hidden="true" />
            </button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className="md:hidden text-white hover:text-accent-orange transition-colors"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 top-[72px] bg-[#070707] z-30 flex flex-col items-center justify-center p-6 md:hidden overflow-y-auto"
          >
            {/* Scrollable container for mobile menu links */}
            <ul className="flex flex-col gap-5 text-center py-8">
              {/* Primary links */}
              {PRIMARY_NAV_ITEMS.map((item, index) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <Link
                    to={item.id}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={activePath === item.id ? "page" : undefined}
                    className={`font-cinzel text-lg tracking-widest uppercase block ${
                      activePath === item.id
                        ? "text-accent-orange font-bold accent-text-glow"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                </motion.li>
              ))}

              <div className="w-12 h-[1px] bg-white/10 mx-auto my-1" />

              {/* Compendium section header */}
              <span className="text-[10px] font-cinzel text-accent-gold/40 tracking-[0.25em] uppercase block">
                Shinobi Archive
              </span>

              {/* Compendium sub-links */}
              {COMPENDIUM_NAV_ITEMS.map((item, index) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (PRIMARY_NAV_ITEMS.length + index) * 0.03 }}
                >
                  <Link
                    to={item.id}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={activePath === item.id ? "page" : undefined}
                    className={`font-cinzel text-sm tracking-wider uppercase block ${
                      activePath === item.id
                        ? "text-accent-orange font-bold accent-text-glow"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                </motion.li>
              ))}

              <div className="w-12 h-[1px] bg-white/10 mx-auto my-1" />
              <div className="flex flex-col items-center gap-2">
                <span className="text-[10px] font-cinzel text-accent-gold/40 tracking-[0.25em] uppercase">
                  VILLAGE ALLEGIANCE
                </span>
                <div className="flex items-center gap-2 bg-white/2 border border-white/5 px-2 py-1 rounded-full">
                  {VILLAGE_THEMES.map((t) => {
                    const isActive = activeTheme === t.name;
                    return (
                      <button
                        key={t.name}
                        onClick={() => {
                          applyTheme(t.name);
                          setMobileMenuOpen(false);
                        }}
                        aria-label={`Align with Hidden ${t.name}`}
                        aria-pressed={isActive}
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-sm cursor-pointer transition-colors ${
                          isActive ? "bg-white/10 border border-white/20" : "opacity-40"
                        }`}
                      >
                        <Sigil name={t.sigil} size={13} style={{ color: isActive ? t.color : undefined }} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <GlobalSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
