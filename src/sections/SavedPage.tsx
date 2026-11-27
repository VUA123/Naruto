import { Heart, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import Sigil from "../components/Sigil";
import useArchiveStore from "../hooks/useArchiveStore";
import { DETAIL_ENTRIES, detailPath } from "../data/details";

export default function SavedPage() {
  const { bookmarks, visited, toggleBookmark } = useArchiveStore();
  const savedSet = new Set(bookmarks);
  const savedEntries = DETAIL_ENTRIES.filter((entry) => savedSet.has(detailPath(entry)));
  const progress = Math.round((visited.length / Math.max(DETAIL_ENTRIES.length, 1)) * 100);

  return (
    <section className="min-h-[70vh] py-20 px-6 md:px-12 bg-[#070707]">
      <div className="max-w-5xl mx-auto">
        <PageHeader
          eyebrow="Your collection"
          title="SAVED RECORDS"
          subtitle="Dossiers you have starred are kept on this device, ready when you return."
          icon={<Heart size={20} />}
        />

        <div className="mb-10 rounded-2xl border border-white/8 bg-white/[0.02] p-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-cinzel text-2xl font-bold text-white">
                {visited.length} <span className="text-base text-white/40">/ {DETAIL_ENTRIES.length}</span>
              </p>
              <p className="mt-1 text-xs tracking-wide text-white/45">Archive records explored</p>
            </div>
            <span className="font-cinzel text-sm font-bold text-accent-orange">{progress}%</span>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/8">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent-orange to-accent-gold transition-[width] duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {savedEntries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/12 px-6 py-20 text-center">
            <Heart size={36} className="mx-auto text-white/20" aria-hidden="true" />
            <p className="mt-5 font-cinzel text-lg font-bold text-white">No records saved yet</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/45">
              Open any dossier and tap Save to build your personal archive shelf.
            </p>
            <Link
              to="/shinobi"
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-accent-orange/40 px-6 py-3 font-cinzel text-[11px] font-bold uppercase tracking-widest text-accent-orange transition-colors hover:bg-accent-orange/10"
            >
              Browse shinobi <ArrowUpRight size={14} />
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {savedEntries.map((entry) => {
              const path = detailPath(entry);
              return (
                <li
                  key={path}
                  className="pointer-spotlight glass-panel relative flex items-center gap-4 rounded-2xl border border-white/8 p-4"
                >
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10"
                    style={{ color: entry.color, backgroundColor: `${entry.color}18` }}
                  >
                    <Sigil name={entry.kind.toLowerCase()} size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-cinzel uppercase tracking-[0.18em] text-accent-gold/70">
                      {entry.kind}
                    </p>
                    <Link
                      to={path}
                      className="block truncate font-cinzel text-base font-bold text-white hover:text-accent-orange"
                    >
                      {entry.title}
                    </Link>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${entry.title} from saved records`}
                    onClick={() => toggleBookmark(path)}
                    className="cursor-pointer rounded-full p-2 text-white/40 transition-colors hover:bg-white/5 hover:text-accent-orange"
                  >
                    <Heart size={16} fill="currentColor" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
