import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { useReducedMotion } from "./hooks/useReducedMotion";
import usePageMeta from "./hooks/usePageMeta";
import useVillageTheme from "./hooks/useVillageTheme";
import Lenis from "lenis";
import Navbar from "./components/Navbar";
import ScrollProgress from "./components/ScrollProgress";
import ArchiveOverview from "./components/ArchiveOverview";
import Hero from "./sections/Hero";
import ShinobiDirectory from "./sections/ShinobiDirectory";
import Clans from "./sections/Clans";
import Villages from "./sections/Villages";
import BijuuCodex from "./sections/BijuuCodex";
import Gallery from "./sections/Gallery";
import { GALLERY_ITEMS } from "./data/gallery";
import type { GalleryItem } from "./data/gallery";
import Mechanics from "./sections/Mechanics";
import Timeline from "./sections/Timeline";
import Dojutsu from "./sections/Dojutsu";
import JutsuLibrary from "./sections/JutsuLibrary";
import Battles from "./sections/Battles";
import Arsenal from "./sections/Arsenal";
import NotFound from "./sections/NotFound";
import DetailPage from "./sections/DetailPage";
import Compare from "./sections/Compare";
import Quiz from "./sections/Quiz";
import SavedPage from "./sections/SavedPage";
import GlossaryIndex from "./sections/GlossaryIndex";
import DailySpotlight from "./components/DailySpotlight";
import Glossary from "./components/Glossary";
import AudioPlayer from "./components/AudioPlayer";
import Footer from "./components/Footer";
import Cursor from "./components/Cursor";
import Loader from "./components/Loader";

const HERO_BG_STORAGE_KEY = "ninja-hero-bg";
const DEFAULT_HERO_BG_ID = "valley";

function resolveHeroBg(id: string | null): GalleryItem | null {
  return (
    GALLERY_ITEMS.find((item) => item.id === id) ??
    GALLERY_ITEMS.find((item) => item.id === DEFAULT_HERO_BG_ID) ??
    null
  );
}

// Utility component to reset scroll position on route transitions
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [customHeroBg, setCustomHeroBg] = useState<GalleryItem | null>(() => {
    try {
      return resolveHeroBg(localStorage.getItem(HERO_BG_STORAGE_KEY));
    } catch {
      return resolveHeroBg(DEFAULT_HERO_BG_ID);
    }
  });
  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  usePageMeta(location.pathname);
  useVillageTheme();

  const handleSelectHeroBg = (item: GalleryItem | null) => {
    setCustomHeroBg(item);
    try {
      if (item) {
        localStorage.setItem(HERO_BG_STORAGE_KEY, item.id);
      } else {
        localStorage.removeItem(HERO_BG_STORAGE_KEY);
      }
    } catch {
      // Storage can be unavailable (private mode / blocked cookies); the
      // selection still works for the current session.
    }
  };

  const handleResetHeroBg = () => {
    setCustomHeroBg(resolveHeroBg(DEFAULT_HERO_BG_ID));
    try {
      localStorage.removeItem(HERO_BG_STORAGE_KEY);
    } catch {
      // Ignore storage failures on reset.
    }
  };

  // Initialize Lenis Smooth Scroll (skipped when the user prefers reduced motion)
  useEffect(() => {
    if (loading || reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
    });

    const raf = (time: number) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, [loading, reducedMotion]);

  if (loading) {
    return <Loader onComplete={() => setLoading(false)} />;
  }

  return (
    <div className="bg-[#070707] text-white min-h-screen relative font-poppins selection:bg-accent-orange selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-accent-orange focus:px-5 focus:py-2 focus:font-cinzel focus:text-xs focus:font-bold focus:tracking-widest focus:text-white"
      >
        Skip to main content
      </a>

      {/* Premium custom mouse follow pointer */}
      <Cursor />

      {/* Reading progress + responsive glowing navbar */}
      <ScrollProgress />
      <Navbar />

      {/* Reset scroll on route change */}
      <ScrollToTop />

      {/* Render Main Section Routes */}
      <main id="main-content" tabIndex={-1} className="pt-20">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0 : 0.28, ease: "easeOut" }}
            className="min-h-[60vh]"
          >
            <Routes location={location}>
          <Route 
            path="/" 
            element={
              <>
                <Hero 
                  onExploreClick={() => navigate("/shinobi")} 
                  customBg={customHeroBg}
                  onResetBg={handleResetHeroBg}
                />
                <DailySpotlight />
                <ArchiveOverview />
              </>
            } 
          />
          <Route path="/shinobi" element={<ShinobiDirectory />} />
          <Route path="/shinobi/:id" element={<DetailPage kind="Shinobi" />} />
          <Route path="/clans" element={<Clans />} />
          <Route path="/clans/:id" element={<DetailPage kind="Clan" />} />
          <Route path="/villages" element={<Villages />} />
          <Route path="/villages/:id" element={<DetailPage kind="Village" />} />
          <Route path="/bijuu" element={<BijuuCodex />} />
          <Route path="/bijuu/:id" element={<DetailPage kind="Bijuu" />} />
          <Route path="/mechanics" element={<Mechanics />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/battles" element={<Battles />} />
          <Route path="/battles/:id" element={<DetailPage kind="Battle" />} />
          <Route path="/dojutsu" element={<Dojutsu />} />
          <Route path="/jutsu" element={<JutsuLibrary />} />
          <Route path="/jutsu/:id" element={<DetailPage kind="Jutsu" />} />
          <Route path="/arsenal" element={<Arsenal />} />
          <Route path="/arsenal/:id" element={<DetailPage />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/glossary" element={<GlossaryIndex />} />
          <Route path="/glossary/:term" element={<DetailPage kind="Glossary" />} />
          <Route 
            path="/gallery" 
            element={
              <Gallery 
                onSelectBackground={handleSelectHeroBg} 
                activeBgId={customHeroBg ? customHeroBg.id : null}
              />
            } 
          />
          <Route path="/gallery/:id" element={<DetailPage kind="Gallery" />} />
          <Route path="*" element={<NotFound />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Persistent global Glossary dictionary helper */}
      <Glossary />

      {/* Persistent global Audio Ambiance synthesizer */}
      <AudioPlayer />

      {/* Luxury Cinematic Footer */}
      <Footer />
    </div>
  );
}
