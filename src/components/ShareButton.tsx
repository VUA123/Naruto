import { Share2 } from "lucide-react";
import { useToast } from "../hooks/useToast";

interface ShareButtonProps {
  label?: string;
  compact?: boolean;
}

async function copyToClipboard(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall back to the legacy copy path below.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export default function ShareButton({ label = "Share", compact = false }: ShareButtonProps) {
  const { showToast } = useToast();

  return (
    <button
      type="button"
      aria-label={`${label} this page`}
      onClick={async () => {
        const copied = await copyToClipboard(window.location.href);
        showToast(copied ? "Link copied to clipboard" : "Could not copy link");
      }}
      className={`no-print btn btn-secondary ${compact ? "btn-icon" : ""}`}
    >
      <Share2 size={13} aria-hidden="true" />
      {!compact && label}
    </button>
  );
}
