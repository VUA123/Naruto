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
      className="no-print btn btn-secondary btn-toggle"
    >
      <Heart size={13} fill={active ? "currentColor" : "none"} aria-hidden="true" />
      {active ? "Saved" : "Save"}
    </button>
  );
}
