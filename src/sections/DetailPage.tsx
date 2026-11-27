import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, GitCompareArrows, Swords } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { DETAIL_ENTRIES, detailPath, findDetail, relatedDetails } from "../data/details";
import type { DetailEntry, DetailKind } from "../data/details";
import { useReducedMotion } from "../hooks/useReducedMotion";
import PageHeader from "../components/PageHeader";

interface DetailPageProps {
  /** When omitted, the slug is resolved across every archive category. */
  kind?: DetailKind;
}

function initials(name: string): string {
  return name
    .replace(/\(.*?\)/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
}

export default function DetailPage({ kind }: DetailPageProps) {
  const params = useParams();
  const slug = params.id ?? params.term ?? params.slug;
  const reducedMotion = useReducedMotion();
  const [imageFailed, setImageFailed] = useState(false);
  const entry = kind ? findDetail(kind, slug) : DETAIL_ENTRIES.find((candidate) => candidate.slug === slug);

  if (!entry) {
    return (
      <section className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <span className="text-8xl mb-6" aria-hidden="true">🕳️</span>
        <h1 className="font-cinzel text-3xl font-black tracking-widest mb-3">CLASSIFIED RECORD NOT FOUND</h1>
        <p className="text-white/50 text-sm font-poppins mb-8 max-w-md">
          No {kind ? kind.toLowerCase() : "archive"} dossier matches that identifier. It may have been sealed away.
        </p>
        <Link
          to="/"
          className="glass-panel-glow px-6 py-3 rounded-full font-cinzel text-xs tracking-widest uppercase text-accent-orange hover:text-white transition-colors"
        >
          Return to the archive
        </Link>
      </section>
    );
  }

  const related = relatedDetails(entry);
  const showImage = Boolean(entry.image) && !imageFailed;

  return (
    <article className="py-12 px-6 md:px-12 bg-[#070707] min-h-screen relative overflow-hidden">
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] pointer-events-none opacity-40"
        style={{ background: `radial-gradient(ellipse at center, ${entry.color}22 0%, transparent 70%)` }}
        aria-hidden="true"
      />

      <div className="max-w-5xl mx-auto relative z-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[10px] font-cinzel tracking-widest uppercase text-white/35 mb-10">
          <Link to="/" className="hover:text-accent-orange transition-colors">Archive</Link>
          <span aria-hidden="true">/</span>
          <Link to={entry.backPath} className="hover:text-accent-orange transition-colors">{entry.kind}</Link>
          <span aria-hidden="true">/</span>
          <span className="text-white/60">{entry.title}</span>
        </nav>

        <PageHeader
          eyebrow={`${entry.kind} Dossier`}
          title={entry.title}
          subtitle={entry.subtitle}
          align="left"
        />

        <motion.header
          initial={{ opacity: 0, y: reducedMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.5 }}
          className="glass-panel-glow rounded-3xl overflow-hidden"
        >
          <div className="h-2 bg-gradient-to-r" style={{ backgroundImage: `linear-gradient(to right, ${entry.color}, #ffb347)` }} aria-hidden="true" />
          <div className="p-7 md:p-10 flex flex-col md:flex-row gap-8 items-start">
            {entry.image && (
              <div
                className="w-full md:w-56 h-56 rounded-2xl overflow-hidden border border-white/10 shrink-0 flex items-center justify-center"
                style={{ background: `radial-gradient(circle at 50% 30%, ${entry.color}25, #0b0b0d 75%)` }}
              >
                {showImage ? (
                  <img
                    src={entry.image}
                    alt={entry.title}
                    onError={() => setImageFailed(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="font-cinzel text-4xl font-black" style={{ color: entry.color }} aria-hidden="true">
                    {initials(entry.title)}
                  </span>
                )}
              </div>
            )}

            <div className="flex-1">
              <p className="text-sm md:text-base text-white/70 font-poppins leading-relaxed">{entry.description}</p>

              {entry.badges.length > 0 && (
                <ul className="flex flex-wrap gap-2 mt-6" aria-label="Record attributes">
                  {entry.badges.map((badge, index) => (
                    <li
                      key={`${badge}-${index}`}
                      className="text-[10px] font-poppins text-white/70 bg-white/5 border border-white/10 rounded-full px-3 py-1.5"
                    >
                      ✦ {badge}
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap gap-3 mt-8">
                <Link
                  to={entry.backPath}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/10 text-white/70 hover:text-white hover:bg-white/5 font-cinzel text-[10px] tracking-widest uppercase transition-colors"
                >
                  <ArrowLeft size={13} aria-hidden="true" /> Back to {entry.kind}
                </Link>
                {entry.kind === "Shinobi" && (
                  <Link
                    to={`/compare?a=${entry.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent-orange/15 border border-accent-orange/40 text-accent-orange hover:text-white font-cinzel text-[10px] tracking-widest uppercase transition-colors"
                  >
                    <GitCompareArrows size={13} aria-hidden="true" /> Compare stats
                  </Link>
                )}
                {entry.kind === "Battle" && (
                  <Link
                    to="/battles"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent-orange/15 border border-accent-orange/40 text-accent-orange hover:text-white font-cinzel text-[10px] tracking-widest uppercase transition-colors"
                  >
                    <Swords size={13} aria-hidden="true" /> All battles
                  </Link>
                )}
              </div>
            </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {entry.stats.length > 0 && (
            <section className="glass-panel rounded-2xl p-6 lg:col-span-1" aria-labelledby="dossier-stats-heading">
              <h2 id="dossier-stats-heading" className="font-cinzel text-xs tracking-[0.25em] uppercase text-accent-gold mb-6">
                Measured Attributes
              </h2>
              <dl className="space-y-5">
                {entry.stats.map((stat) => (
                  <div key={stat.label}>
                    <div className="flex justify-between text-xs text-white/60 mb-1.5 font-poppins">
                      <dt>{stat.label}</dt>
                      <dd>{stat.value}/100</dd>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundImage: `linear-gradient(to right, ${entry.color}, #ffb347)` }}
                        initial={{ width: reducedMotion ? `${stat.value}%` : 0 }}
                        animate={{ width: `${stat.value}%` }}
                        transition={{ duration: reducedMotion ? 0 : 0.8 }}
                      />
                    </div>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <div className={`space-y-8 ${entry.stats.length > 0 ? "lg:col-span-2" : "lg:col-span-3"}`}>
            {entry.sections.map((section) => (
              <section key={section.heading} className="glass-panel rounded-2xl p-6 md:p-8" aria-labelledby={`section-${entry.slug}-${slugifyHeading(section.heading)}`}>
                <h2
                  id={`section-${entry.slug}-${slugifyHeading(section.heading)}`}
                  className="font-cinzel text-lg font-bold tracking-wider text-white mb-4 flex items-center gap-3"
                >
                  <span className="w-1.5 h-6 rounded-full" style={{ backgroundColor: entry.color }} aria-hidden="true" />
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-sm text-white/65 font-poppins leading-relaxed whitespace-pre-line mb-3 last:mb-0">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}

            {related.length > 0 && (
              <section className="pt-2" aria-labelledby="related-heading">
                <h2 id="related-heading" className="font-cinzel text-xs tracking-[0.25em] uppercase text-accent-gold mb-4">
                  Related Records
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {related.map((item: DetailEntry) => (
                    <li key={`${item.kind}-${item.slug}`}>
                      <Link
                        to={detailPath(item)}
                        className="glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-3 group hover:border-accent-orange/40 transition-colors"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-cinzel text-white group-hover:text-accent-orange transition-colors truncate">{item.title}</span>
                          <span className="block text-[10px] text-white/35 font-poppins truncate">{item.subtitle}</span>
                        </span>
                        <ArrowRight size={14} className="text-white/30 group-hover:text-accent-orange shrink-0" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function slugifyHeading(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
}
