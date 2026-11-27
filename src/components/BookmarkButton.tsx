import { Heart } from "lucide-react";
import useArchiveStore from "../hooks/useArchiveStore";
import { useToast } from "../hooks/useToast";

interface BookmarkButtonProps {
  path: string;
  title: string;
}

export default function BookmarkButton({ path, title }: BookmarkButtonProps) {
  const { isBookmarked, toggleBookmark } = useArchiveStore();
  const { showToast } = useToast();
  const active = isBookmarked(path);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remove ${title} from saved records` : `Save ${title} to records`}
      onClick={() => {
        const saved = toggleBookmark(path);
        showToast(saved ? "Saved to your records" : "Removed from saved records");
      }}
      className={`no-print inline-flex cursor-pointer items-center gap-2 rounded-full border px-5 py-2.5 font-cinzel text-[10px] font-bold uppercase tracking-widest transition-colors ${
        active
          ? "border-accent-orange/50 bg-accent-orange/15 text-accent-orange"
          : "border-white/10 text-white/70 hover:border-accent-orange/40 hover:text-white"
      }`}
    >
      <Heart size={13} fill={active ? "currentColor" : "none"} aria-hidden="true" />
      {active ? "Saved" : "Save"}
    </button>
  );
}
