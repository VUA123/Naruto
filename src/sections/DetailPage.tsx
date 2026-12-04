import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, GitCompareArrows, Sparkles, Swords } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { DETAIL_ENTRIES, detailPath, findDetail, relatedDetails } from "../data/details";
import type { DetailEntry, DetailKind } from "../data/details";
import { useReducedMotion } from "../hooks/useReducedMotion";
import useArchiveStore from "../hooks/useArchiveStore";
import usePointerSpotlight from "../hooks/usePointerSpotlight";
import PageHeader from "../components/PageHeader";
import Sigil from "../components/Sigil";
import BookmarkButton from "../components/BookmarkButton";
import ShareButton from "../components/ShareButton";
import AnimatedNumber from "../components/AnimatedNumber";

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

function slugifyHeading(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
}

export default function DetailPage({ kind }: DetailPageProps) {
  const params = useParams();
  const slug = params.id ?? params.term ?? params.slug;
  const entry = kind ? findDetail(kind, slug) : DETAIL_ENTRIES.find((candidate) => candidate.slug === slug);
  const path = entry ? detailPath(entry) : null;
  const reducedMotion = useReducedMotion();
  const spotlight = usePointerSpotlight();
  const { markVisited } = useArchiveStore();
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (path) markVisited(path);
  }, [path, markVisited]);

  if (!entry) {
    return (
      <section className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <span
          className="mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-white/10 text-white/15"
          aria-hidden="true"
        >
          <Sigil name="scroll" size={48} />
        </span>
        <h1 className="mb-3 font-cinzel text-3xl font-black tracking-widest">CLASSIFIED RECORD NOT FOUND</h1>
        <p className="mb-8 max-w-md font-poppins text-sm text-white/50">
          No {kind ? kind.toLowerCase() : "archive"} dossier matches that identifier. It may have been sealed away.
        </p>
        <Link to="/" className="btn btn-primary">
          Return to the archive
        </Link>
      </section>
    );
  }

  const related = relatedDetails(entry);
  const showImage = Boolean(entry.image) && !imageFailed;
  const hasSidebar = entry.stats.length > 0 || entry.sections.length > 1;

  return (
    <article className="relative min-h-screen overflow-hidden bg-[#070707] px-6 py-12 md:px-12">
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 opacity-40"
        style={{ background: `radial-gradient(ellipse at center, ${entry.color}22 0%, transparent 70%)` }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-5xl">
        <nav
          aria-label="Breadcrumb"
          className="no-print mb-10 flex flex-wrap items-center gap-2 font-cinzel text-[10px] uppercase tracking-widest text-white/55"
        >
          <Link to="/" className="transition-colors hover:text-accent-orange">Archive</Link>
          <span aria-hidden="true">/</span>
          <Link to={entry.backPath} className="transition-colors hover:text-accent-orange">{entry.kind}</Link>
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
          className="glass-panel-glow overflow-hidden rounded-3xl"
          {...spotlight}
        >
          <div
            className="pointer-spotlight h-2 bg-gradient-to-r"
            style={{ backgroundImage: `linear-gradient(to right, ${entry.color}, var(--color-accent-gold))` }}
            aria-hidden="true"
          />
          <div className="flex flex-col items-start gap-8 p-7 md:flex-row md:p-10">
            <div
              className="pointer-spotlight h-56 w-full shrink-0 overflow-hidden rounded-2xl border border-white/10"
              style={{ background: `radial-gradient(circle at 50% 30%, ${entry.color}25, #0b0b0d 75%)` }}
            >
              {showImage ? (
                <img
                  src={entry.image}
                  alt={entry.title}
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <span
                  className="flex h-full w-full items-center justify-center font-cinzel text-4xl font-black"
                  style={{ color: entry.color }}
                  aria-hidden="true"
                >
                  {initials(entry.title)}
                </span>
              )}
            </div>

            <div className="flex-1">
              <p className="font-poppins text-sm leading-relaxed text-white/70 md:text-base">{entry.description}</p>

              <dl className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <dt className="meta-label">Classification</dt>
                  <dd className="meta-value">{entry.kind}</dd>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <dt className="meta-label">Sections</dt>
                  <dd className="meta-value tabular-nums">{entry.sections.length}</dd>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <dt className="meta-label">Related</dt>
                  <dd className="meta-value tabular-nums">{related.length}</dd>
                </div>
              </dl>

              {entry.badges.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Record attributes">
                  {entry.badges.map((badge, index) => (
                    <li
                      key={`${badge}-${index}`}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-poppins text-[10px] text-white/75"
                    >
                      <Sparkles size={9} className="mr-1.5 inline text-accent-gold" aria-hidden="true" />
                      {badge}
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-6 border-l border-accent-orange/40 pl-3 font-poppins text-[10px] leading-relaxed text-white/55">
                Last updated 27 Nov 2026 · Compiled from Naruto manga and anime canon. Fan-made reference.
              </p>

              <div className="no-print mt-8 flex flex-wrap items-center gap-2.5">
                <Link to={entry.backPath} className="btn btn-secondary">
                  <ArrowLeft size={13} aria-hidden="true" /> Back to {entry.kind}
                </Link>
                {entry.kind === "Shinobi" && (
                  <Link to={`/compare?a=${entry.slug}`} className="btn btn-primary">
                    <GitCompareArrows size={13} aria-hidden="true" /> Compare stats
                  </Link>
                )}
                {entry.kind === "Battle" && (
                  <Link to="/battles" className="btn btn-primary">
                    <Swords size={13} aria-hidden="true" /> All battles
                  </Link>
                )}
                <BookmarkButton path={path!} title={entry.title} />
                <ShareButton />
              </div>
            </div>
          </div>
        </motion.header>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {hasSidebar && (
            <aside className="space-y-6 lg:col-span-1">
              {entry.stats.length > 0 && (
                <section className="glass-panel rounded-2xl p-6" aria-labelledby="dossier-stats-heading">
                  <h2 id="dossier-stats-heading" className="mb-6 font-cinzel text-xs uppercase tracking-[0.25em] text-accent-gold">
                    Measured Attributes
                  </h2>
                  <dl className="space-y-5">
                    {entry.stats.map((stat) => (
                      <div key={stat.label}>
                        <div className="mb-1.5 flex items-baseline justify-between font-poppins text-xs text-white/65">
                          <dt>{stat.label}</dt>
                          <dd>
                            <AnimatedNumber
                              value={stat.value}
                              suffix="/100"
                              className="font-mono text-sm font-semibold text-white tabular-nums"
                            />
                          </dd>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ backgroundImage: `linear-gradient(to right, ${entry.color}, var(--color-accent-gold))` }}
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

              {entry.sections.length > 1 && (
                <nav
                  aria-label="On this page"
                  className="glass-panel no-print sticky top-24 hidden rounded-2xl p-5 lg:block"
                >
                  <h2 className="mb-4 font-cinzel text-[10px] uppercase tracking-[0.25em] text-accent-gold">
                    On this page
                  </h2>
                  <ul className="space-y-2.5">
                    {entry.sections.map((section) => (
                      <li key={section.heading}>
                        <a
                          href={`#section-${entry.slug}-${slugifyHeading(section.heading)}`}
                          className="block text-xs text-white/60 transition-colors hover:text-accent-orange"
                        >
                          {section.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </aside>
          )}

          <div className={`space-y-8 ${hasSidebar ? "lg:col-span-2" : "lg:col-span-3"}`}>
            {entry.sections.map((section) => {
              const sectionId = `section-${entry.slug}-${slugifyHeading(section.heading)}`;
              return (
                <section
                  key={section.heading}
                  id={sectionId}
                  className="glass-panel scroll-mt-24 rounded-2xl p-6 md:p-8"
                  aria-labelledby={`heading-${sectionId}`}
                >
                  <h2
                    id={`heading-${sectionId}`}
                    className="mb-4 flex items-center gap-3 font-cinzel text-lg font-bold tracking-wider text-white"
                  >
                    <span className="h-6 w-1.5 rounded-full" style={{ backgroundColor: entry.color }} aria-hidden="true" />
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph, index) => (
                    <p
                      key={index}
                      className="mb-3 whitespace-pre-line font-poppins text-sm leading-relaxed text-white/65 last:mb-0"
                    >
                      {paragraph}
                    </p>
                  ))}
                </section>
              );
            })}

            {related.length > 0 && (
              <section className="pt-2" aria-labelledby="related-heading">
                <h2 id="related-heading" className="mb-4 font-cinzel text-xs uppercase tracking-[0.25em] text-accent-gold">
                  Related Records
                </h2>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {related.map((item: DetailEntry) => (
                    <li key={`${item.kind}-${item.slug}`}>
                      <Link
                        to={detailPath(item)}
                        className="glass-panel group flex items-center justify-between gap-3 rounded-xl px-4 py-3 transition-colors hover:border-accent-orange/40"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-cinzel text-[9px] uppercase tracking-[0.18em] text-accent-gold/80">
                            {item.kind}
                          </span>
                          <span className="mt-0.5 block truncate font-cinzel text-sm text-white transition-colors group-hover:text-accent-orange">
                            {item.title}
                          </span>
                          <span className="block truncate font-poppins text-[10px] text-white/55">{item.subtitle}</span>
                        </span>
                        <ArrowRight size={14} className="shrink-0 text-white/50 transition-transform group-hover:translate-x-0.5 group-hover:text-accent-orange" aria-hidden="true" />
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
